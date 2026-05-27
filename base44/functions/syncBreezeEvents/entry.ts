import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const API_KEY = Deno.env.get("BREEZE_API_KEY");
const RAW_SUBDOMAIN = Deno.env.get("BREEZE_SUBDOMAIN") || "";
const SUBDOMAIN = RAW_SUBDOMAIN.replace(/^https?:\/\//, '').replace(/\.breezechms\.com.*$/, '').replace(/\/$/, '');
const BASE = `https://${SUBDOMAIN}.breezechms.com/api`;

async function breezeGet(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetch(url.toString(), { headers: { 'Content-Type': 'application/json', 'Api-Key': API_KEY } });
  if (!res.ok) throw new Error(`Breeze ${res.status}: ${await res.text()}`);
  return res.json();
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    const LEADER_ROLES = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'];
    const SUPER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
      .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
    const userEmail = (user?.email || "").toLowerCase();
    const isLeader = user && (LEADER_ROLES.includes(user.role) || SUPER_EMAILS.includes(userEmail));
    if (!isLeader) {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    console.log('[SyncBreezeEvents] Starting event sync...');

    // Fetch events for next 90 days
    const now = new Date();
    const start = now.toISOString().split('T')[0];
    const end = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const breezeEvents = await breezeGet('/events', { start, end, details: 1 });
    console.log(`[SyncBreezeEvents] Fetched ${breezeEvents.length} events from Breeze`);

    // Get existing Evento records that came from Breeze
    const existingEvents = await base44.asServiceRole.entities.Evento.filter({ category: 'Breeze' }, '-date', 500);
    const existingByBreezeId = {};
    existingEvents.forEach(e => {
      if (e.breeze_event_id) existingByBreezeId[e.breeze_event_id] = e;
    });

    let created = 0, updated = 0, skipped = 0;

    for (const bEvent of breezeEvents) {
      const instanceId = bEvent.id;
      const name = bEvent.name || 'Evento Breeze';
      
      // Parse datetime
      let dateStr = '';
      let timeStr = '';
      if (bEvent.start_datetime) {
        const parts = bEvent.start_datetime.split(' ');
        dateStr = parts[0]; // YYYY-MM-DD
        if (parts[1]) {
          const [hh, mm] = parts[1].split(':');
          const h = parseInt(hh);
          const ampm = h >= 12 ? 'PM' : 'AM';
          const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
          timeStr = `${h12}:${mm} ${ampm}`;
        }
      }

      if (!dateStr) { skipped++; continue; }

      const eventData = {
        title: name,
        date: dateStr,
        time: timeStr,
        category: 'Breeze',
        description: bEvent.description || '',
        breeze_event_id: instanceId,
      };

      if (existingByBreezeId[instanceId]) {
        // Update existing
        await base44.asServiceRole.entities.Evento.update(existingByBreezeId[instanceId].id, eventData);
        updated++;
      } else {
        // Create new
        await base44.asServiceRole.entities.Evento.create(eventData);
        created++;
      }
    }

    // Update sync state
    const nowStr = new Date().toISOString();
    const states = await base44.asServiceRole.entities.SyncState.filter({ sync_type: 'breeze_events' });
    if (states[0]) {
      await base44.asServiceRole.entities.SyncState.update(states[0].id, { last_sync: nowStr, last_count: breezeEvents.length, details: JSON.stringify({ created, updated, skipped }) });
    } else {
      await base44.asServiceRole.entities.SyncState.create({ sync_type: 'breeze_events', last_sync: nowStr, last_count: breezeEvents.length, details: JSON.stringify({ created, updated, skipped }) });
    }

    console.log(`[SyncBreezeEvents] Done: created=${created}, updated=${updated}, skipped=${skipped}`);
    return Response.json({ success: true, total_breeze: breezeEvents.length, created, updated, skipped });
  } catch (error) {
    console.error(`[SyncBreezeEvents] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});