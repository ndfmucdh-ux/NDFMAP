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
      console.log('[AutoBreeze] Breeze not configured, skipping');
      return Response.json({ skipped: true });
    }

    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { event, data } = body;

    if (!data || event?.type !== 'create') {
      return Response.json({ skipped: true, reason: 'not a create event' });
    }

    const fullName = data.full_name || '';
    const email = data.email || '';
    const phone = data.phone || '';

    if (!fullName && !email) {
      return Response.json({ skipped: true, reason: 'no name or email' });
    }

    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    console.log(`[AutoBreeze] New user registered: ${fullName} (${email})`);

    // Check if already exists in Breeze
    if (email) {
      const existing = await breezeGet('/people', { details: 1, limit: 3, filter_json: JSON.stringify({ email: email }) });
      if (existing && existing.length > 0) {
        // Link Breeze ID to user
        const breezeId = existing[0].id;
        await base44.asServiceRole.entities.User.update(data.id, { breeze_id: breezeId });
        console.log(`[AutoBreeze] User already exists in Breeze (ID: ${breezeId}), linked.`);
        return Response.json({ success: true, action: 'linked', breeze_id: breezeId });
      }
    }

    // Create in Breeze
    const params = { first: firstName, last: lastName };
    if (email || phone) {
      const fieldsArr = [];
      if (email) fieldsArr.push({ field_type: 'email', details: email });
      if (phone) fieldsArr.push({ field_type: 'phone', details: phone });
      params.fields_json = JSON.stringify(fieldsArr);
    }

    const result = await breezeGet('/people/add', params);
    const breezeId = result?.id;

    if (breezeId) {
      await base44.asServiceRole.entities.User.update(data.id, { breeze_id: breezeId });
      console.log(`[AutoBreeze] Created in Breeze (ID: ${breezeId})`);
    }

    return Response.json({ success: true, action: 'created', breeze_id: breezeId });
  } catch (error) {
    console.error(`[AutoBreeze] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});