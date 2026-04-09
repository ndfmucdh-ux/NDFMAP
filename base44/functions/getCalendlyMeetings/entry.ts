import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('calendly');

    const userRes = await fetch('https://api.calendly.com/users/me', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    if (!userRes.ok) throw new Error("Failed to get user");
    const calendlyUser = (await userRes.json()).resource;

    const minStartTime = new Date().toISOString();
    const maxTime = new Date();
    maxTime.setDate(maxTime.getDate() + 7);
    const maxStartTime = maxTime.toISOString();
    
    const eventsRes = await fetch(`https://api.calendly.com/scheduled_events?user=${calendlyUser.uri}&min_start_time=${minStartTime}&max_start_time=${maxStartTime}`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const scheduledEvents = eventsRes.ok ? (await eventsRes.json()).collection : [];

    const typesRes = await fetch(`https://api.calendly.com/event_types?user=${calendlyUser.uri}`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const eventTypes = typesRes.ok ? (await typesRes.json()).collection : [];

    const availableSlots = [];
    const start = new Date();
    start.setMinutes(start.getMinutes() + 5);
    const end = new Date();
    end.setDate(end.getDate() + 7);

    for (const et of eventTypes) {
      if (et.active) {
         const timesRes = await fetch(`https://api.calendly.com/event_type_available_times?event_type=${et.uri}&start_time=${start.toISOString()}&end_time=${end.toISOString()}`, {
           headers: { 'Authorization': `Bearer ${accessToken}` }
         });
         if (timesRes.ok) {
            const times = await timesRes.json();
            availableSlots.push({
              event_type: et.name,
              duration: et.duration,
              slots: times.collection[0]?.time_slots || []
            });
         }
      }
    }

    return Response.json({ scheduledEvents, availableSlots, eventTypes });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});