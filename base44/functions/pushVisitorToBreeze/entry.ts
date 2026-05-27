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
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { first_name, last_name, email, phone } = await req.json();

    if (!first_name) {
      return Response.json({ error: 'first_name required' }, { status: 400 });
    }

    console.log(`[PushToBreeze] Adding visitor: ${first_name} ${last_name || ''}`);

    // Build fields_json for email and phone
    const fields = {};
    // Breeze fields_json format is { "field_id": { "field_type": "type", "details": "value" } }
    // We'll use the simple people/add endpoint which accepts first, last, fields_json
    
    const params = { first: first_name, last: last_name || '' };
    
    // If we have email or phone, pass them via fields_json
    if (email || phone) {
      const fieldsArr = [];
      if (email) fieldsArr.push({ field_type: 'email', details: email });
      if (phone) fieldsArr.push({ field_type: 'phone', details: phone });
      params.fields_json = JSON.stringify(fieldsArr);
    }

    const result = await breezeGet('/people/add', params);
    console.log(`[PushToBreeze] Created Breeze person ID: ${result?.id || 'unknown'}`);

    return Response.json({
      success: true,
      breeze_person_id: result?.id,
      name: `${first_name} ${last_name || ''}`.trim()
    });
  } catch (error) {
    console.error(`[PushToBreeze] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});