import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);
    const state = body.data._provider_meta['x-goog-resource-state'];
    
    // Respond to initial sync validation
    if (state === 'sync') return Response.json({ status: 'sync_ack' });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    // Load sync token from SyncState entity
    const existing = await base44.asServiceRole.entities.SyncState.list();
    const syncRecord = existing.length > 0 ? existing[0] : null;

    let url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=100';
    if (syncRecord?.sync_token) {
      url += `&syncToken=${syncRecord.sync_token}`;
    } else {
      url += '&timeMin=' + new Date(Date.now() - 7*24*60*60*1000).toISOString();
    }

    let res = await fetch(url, { headers: authHeader });
    if (res.status === 410) {
      // syncToken expired — do a fresh sync with timeMin instead
      url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=100'
        + '&timeMin=' + new Date(Date.now() - 7*24*60*60*1000).toISOString();
      res = await fetch(url, { headers: authHeader });
    }
    if (!res.ok) return Response.json({ status: 'api_error' });

    const allItems = [];
    let pageData = await res.json();
    let newSyncToken = null;
    while (true) {
      allItems.push(...(pageData.items || []));
      if (pageData.nextSyncToken) newSyncToken = pageData.nextSyncToken;
      if (!pageData.nextPageToken) break;
      const nextRes = await fetch(
        url + `&pageToken=${pageData.nextPageToken}`,
        { headers: authHeader }
      );
      if (!nextRes.ok) break;
      pageData = await nextRes.json();
    }

    // Process changed events
    for (const gEvent of allItems) {
      if (gEvent.status === 'cancelled') continue; // Simple cancel ignore
      
      const title = gEvent.summary || 'Evento sin título';
      const date = gEvent.start?.date || gEvent.start?.dateTime?.split('T')[0] || new Date().toISOString().split('T')[0];
      let time = '';
      if (gEvent.start?.dateTime) {
         time = new Date(gEvent.start.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      }
      
      // Save event to NDFM database
      // Avoid duplicates using titles + dates as a crude key, but for this demo just insert if it looks new.
      const existingEvts = await base44.asServiceRole.entities.Evento.filter({ title, date });
      if (existingEvts.length === 0) {
         await base44.asServiceRole.entities.Evento.create({
            title: title,
            date: date,
            time: time,
            location: gEvent.location || "",
            description: gEvent.description || "",
            category: "General"
         });
      }
    }

    // Save the new syncToken AFTER successful processing
    if (newSyncToken) {
      if (syncRecord) {
        await base44.asServiceRole.entities.SyncState.update(syncRecord.id, { sync_token: newSyncToken });
      } else {
        await base44.asServiceRole.entities.SyncState.create({ sync_token: newSyncToken });
      }
    }
    
    return Response.json({ status: 'ok', processed: allItems.length });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});