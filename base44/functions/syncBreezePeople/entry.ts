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
    if (!user || !['admin', 'master_admin', 'pastor'].includes(user.role)) {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    console.log('[SyncBreeze] Starting people sync...');

    // Fetch all people from Breeze with details
    const breezePeople = await breezeGet('/people', { details: 1, limit: 500 });
    console.log(`[SyncBreeze] Fetched ${breezePeople.length} people from Breeze`);

    // Get last sync state
    let syncState;
    try {
      const states = await base44.asServiceRole.entities.SyncState.filter({ sync_type: 'breeze_people' });
      syncState = states[0];
    } catch { syncState = null; }

    const lastSyncDate = syncState?.last_sync || '2000-01-01';
    let created = 0, updated = 0, skipped = 0;

    for (const person of breezePeople) {
      const firstName = person.force_first_name || person.first_name || '';
      const lastName = person.last_name || '';
      const fullName = `${firstName} ${lastName}`.trim();
      
      // Extract email from details if available
      let email = '';
      let phone = '';
      if (person.details) {
        // Breeze details come as field groups
        for (const section of Object.values(person.details)) {
          if (Array.isArray(section)) {
            for (const field of section) {
              if (field.field_type === 'email' && field.details) email = field.details;
              if (field.field_type === 'phone' && field.details) phone = field.details;
            }
          }
        }
      }

      // Try to find existing user by breeze_id or email
      let existingUsers = [];
      try {
        existingUsers = await base44.asServiceRole.entities.User.filter({ breeze_id: person.id });
      } catch { /* no results */ }

      if (existingUsers.length === 0 && email) {
        try {
          existingUsers = await base44.asServiceRole.entities.User.filter({ email: email });
        } catch { /* no results */ }
      }

      if (existingUsers.length > 0) {
        // Update existing user with Breeze data
        const existing = existingUsers[0];
        const updateData = { breeze_id: person.id };
        if (phone && !existing.phone) updateData.phone = phone;
        if (person.path && !person.path.includes('generic')) {
          updateData.breeze_avatar = `https://${SUBDOMAIN}.breezechms.com/${person.path}`;
        }
        await base44.asServiceRole.entities.User.update(existing.id, updateData);
        updated++;
      } else {
        skipped++; // Can't create User entities directly — they need to sign up
      }
    }

    // Update sync state
    const now = new Date().toISOString();
    if (syncState) {
      await base44.asServiceRole.entities.SyncState.update(syncState.id, {
        last_sync: now,
        last_count: breezePeople.length,
        details: JSON.stringify({ created, updated, skipped })
      });
    } else {
      await base44.asServiceRole.entities.SyncState.create({
        sync_type: 'breeze_people',
        last_sync: now,
        last_count: breezePeople.length,
        details: JSON.stringify({ created, updated, skipped })
      });
    }

    console.log(`[SyncBreeze] Done: updated=${updated}, skipped=${skipped}`);
    return Response.json({
      success: true,
      total_breeze: breezePeople.length,
      updated, skipped,
      last_sync: now
    });
  } catch (error) {
    console.error(`[SyncBreeze] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});