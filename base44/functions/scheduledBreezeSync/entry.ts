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
    if (!API_KEY || !SUBDOMAIN) {
      console.log('[ScheduledSync] Breeze not configured');
      return Response.json({ skipped: true });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const expectedSecret = Deno.env.get("AUTOMATION_SHARED_SECRET") || "";
    const hasSecret = Boolean(expectedSecret) && (body.automation_token === expectedSecret || req.headers.get("x-automation-secret") === expectedSecret);
    const hasInternalTrigger = Boolean(req.headers.get("x-base44-automation-id") || req.headers.get("x-base44-workflow-id"));
    const LEADER_ROLES = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'];
    const SUPER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
      .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
    const isAuth = await base44.auth.isAuthenticated().catch(() => false);
    if (isAuth) {
      const caller = await base44.auth.me();
      const callerEmail = (caller?.email || "").toLowerCase();
      const isLeader = caller && (LEADER_ROLES.includes(caller.role) || SUPER_EMAILS.includes(callerEmail));
      if (!isLeader) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!hasSecret && !hasInternalTrigger) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ═══ 1. SYNC PEOPLE ═══
    console.log('[ScheduledSync] Starting people sync...');
    const breezePeople = await breezeGet('/people', { details: 1, limit: 500 });
    let pUpdated = 0;

    // Pre-fetch all app users to avoid N+1 queries
    const allUsers = await base44.asServiceRole.entities.User.list('-created_date', 5000);
    const usersByEmail = {};
    for (const u of allUsers) {
      if (u.email) usersByEmail[u.email.toLowerCase()] = u;
    }

    for (const person of breezePeople) {
      let email = '';
      let phone = '';
      if (person.details) {
        for (const section of Object.values(person.details)) {
          if (Array.isArray(section)) {
            for (const field of section) {
              if (field.field_type === 'email' && field.details) email = field.details;
              if (field.field_type === 'phone' && field.details) phone = field.details;
            }
          }
        }
      }

      if (email) {
        const existing = usersByEmail[email.toLowerCase()];
        if (existing) {
          const updates = { breeze_id: person.id };
          if (phone && !existing.phone) updates.phone = phone;
          if (person.path && !person.path.includes('generic')) {
            updates.breeze_avatar = `https://${SUBDOMAIN}.breezechms.com/${person.path}`;
          }
          await base44.asServiceRole.entities.User.update(existing.id, updates);
          pUpdated++;
        }
      }
    }

    // ═══ 2. SYNC EVENTS ═══
    console.log('[ScheduledSync] Starting events sync...');
    const now = new Date();
    const start = now.toISOString().split('T')[0];
    const end = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const breezeEvents = await breezeGet('/events', { start, end });

    const existingEvents = await base44.asServiceRole.entities.Evento.filter({ category: 'Breeze' }, '-date', 500);
    const existingMap = {};
    existingEvents.forEach(e => { if (e.breeze_event_id) existingMap[e.breeze_event_id] = e; });

    let eCreated = 0, eUpdated = 0;
    for (const be of breezeEvents) {
      let dateStr = '';
      let timeStr = '';
      if (be.start_datetime) {
        const parts = be.start_datetime.split(' ');
        dateStr = parts[0];
        if (parts[1]) {
          const [hh, mm] = parts[1].split(':');
          const h = parseInt(hh);
          const ampm = h >= 12 ? 'PM' : 'AM';
          const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
          timeStr = `${h12}:${mm} ${ampm}`;
        }
      }
      if (!dateStr) continue;

      const evData = { title: be.name || 'Evento Breeze', date: dateStr, time: timeStr, category: 'Breeze', breeze_event_id: be.id };

      if (existingMap[be.id]) {
        await base44.asServiceRole.entities.Evento.update(existingMap[be.id].id, evData);
        eUpdated++;
      } else {
        await base44.asServiceRole.entities.Evento.create(evData);
        eCreated++;
      }
    }

    // ═══ 3. UPDATE SYNC STATE ═══
    const nowStr = new Date().toISOString();
    const summary = { people_updated: pUpdated, people_total: breezePeople.length, events_created: eCreated, events_updated: eUpdated };

    try {
      const states = await base44.asServiceRole.entities.SyncState.filter({ sync_type: 'breeze_scheduled' });
      if (states[0]) {
        await base44.asServiceRole.entities.SyncState.update(states[0].id, { last_sync: nowStr, last_count: breezePeople.length, details: JSON.stringify(summary) });
      } else {
        await base44.asServiceRole.entities.SyncState.create({ sync_type: 'breeze_scheduled', last_sync: nowStr, last_count: breezePeople.length, details: JSON.stringify(summary) });
      }
    } catch {}

    console.log(`[ScheduledSync] Complete: ${JSON.stringify(summary)}`);
    return Response.json({ success: true, ...summary });
  } catch (error) {
    console.error(`[ScheduledSync] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});