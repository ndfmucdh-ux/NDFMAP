import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('calendly');

    // 1. Get current user
    const meRes = await fetch('https://api.calendly.com/users/me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!meRes.ok) return Response.json({ error: 'Failed to get Calendly user' }, { status: 500 });
    const meData = await meRes.json();
    const userUri = meData.resource.uri;
    const orgUri = meData.resource.current_organization;

    // 2. Get active event types
    const etRes = await fetch(`https://api.calendly.com/event_types?user=${encodeURIComponent(userUri)}&active=true`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!etRes.ok) return Response.json({ error: 'Failed to get event types' }, { status: 500 });
    const etData = await etRes.json();

    const eventTypes = (etData.collection || []).map(et => ({
      uri: et.uri,
      name: et.name,
      slug: et.slug,
      duration: et.duration,
      scheduling_url: et.scheduling_url,
      description: et.description_plain || '',
      color: et.color,
      active: et.active,
    }));

    // 3. Get available times for each event type (next 7 days)
    const now = new Date();
    const startTime = new Date(now.getTime() + 5 * 60 * 1000).toISOString(); // 5 min buffer
    const endTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const slotsMap = {};
    for (const et of eventTypes) {
      const slotsRes = await fetch(
        `https://api.calendly.com/event_type_available_times?event_type=${encodeURIComponent(et.uri)}&start_time=${startTime}&end_time=${endTime}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (slotsRes.ok) {
        const slotsData = await slotsRes.json();
        slotsMap[et.uri] = (slotsData.collection || []).map(s => ({
          start: s.start_time,
          status: s.status,
        }));
      }
    }

    // 4. Get upcoming scheduled events
    const schedRes = await fetch(
      `https://api.calendly.com/scheduled_events?user=${encodeURIComponent(userUri)}&min_start_time=${now.toISOString()}&max_start_time=${endTime}&status=active&count=20`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    let scheduledEvents = [];
    if (schedRes.ok) {
      const schedData = await schedRes.json();
      scheduledEvents = (schedData.collection || []).map(e => ({
        name: e.name,
        start: e.start_time,
        end: e.end_time,
        status: e.status,
        location: e.location?.join_url || e.location?.location || '',
        uri: e.uri,
      }));
    }

    return Response.json({
      eventTypes,
      availableSlots: slotsMap,
      scheduledEvents,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});