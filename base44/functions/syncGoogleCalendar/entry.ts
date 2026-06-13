import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);

    // Only allow trigger invocations (Google webhook) or admins
    const isTrigger = !!body?.event?.type || !!body?.data?._provider_meta;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const state = body.data?._provider_meta?.['x-goog-resource-state'];
    
    if (state === 'sync') return Response.json({ status: 'sync_ack' });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + 365*24*60*60*1000).toISOString();
    let url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=2500&singleEvents=true&timeMin=${timeMin}&timeMax=${timeMax}`;

    let res = await fetch(url, { headers: authHeader });
    if (!res.ok) return Response.json({ status: 'api_error' });

    const allItems = [];
    let pageData = await res.json();
    while (true) {
      allItems.push(...(pageData.items || []));
      if (!pageData.nextPageToken) break;
      const nextRes = await fetch(
        url + `&pageToken=${pageData.nextPageToken}`,
        { headers: authHeader }
      );
      if (!nextRes.ok) break;
      pageData = await nextRes.json();
    }

    // Pre-fetch existing events once (avoid N+1 query per Google event)
    const existingEvents = await base44.asServiceRole.entities.Evento.list('-date', 5000);
    const existingKeys = new Set(existingEvents.map(e => `${e.title}|${e.date}`));

    let createdCount = 0;
    for (const gEvent of allItems) {
      if (gEvent.status === 'cancelled') continue;

      const title = gEvent.summary || 'Evento sin título';
      const date = gEvent.start?.date || gEvent.start?.dateTime?.split('T')[0] || new Date().toISOString().split('T')[0];
      let time = '';
      if (gEvent.start?.dateTime) {
         time = new Date(gEvent.start.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      }

      const key = `${title}|${date}`;
      if (!existingKeys.has(key)) {
         await base44.asServiceRole.entities.Evento.create({
            title: title,
            date: date,
            time: time,
            location: gEvent.location || "",
            description: gEvent.description || "",
            category: "General"
         });
         existingKeys.add(key); // prevent dupes within the same batch
         createdCount++;
      }
    }

    return Response.json({ status: 'ok', processed: allItems.length, created: createdCount });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});