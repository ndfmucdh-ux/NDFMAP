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
    if (!user || !['admin', 'master_admin', 'pastor', 'lider', 'pastoral_care'].includes(user.role)) {
      return Response.json({ error: 'Leader access required' }, { status: 403 });
    }

    const { limit = 200, offset = 0 } = await req.json();

    console.log(`[BreezeLive] Fetching people limit=${limit} offset=${offset}`);
    const people = await breezeGet('/people', { details: 1, limit, offset });

    // Transform into a clean format
    const transformed = people.map(p => {
      let email = '';
      let phone = '';
      let address = '';
      
      if (p.details) {
        for (const section of Object.values(p.details)) {
          if (Array.isArray(section)) {
            for (const field of section) {
              if (field.field_type === 'email' && field.details) email = field.details;
              if (field.field_type === 'phone' && field.details) phone = field.details;
              if (field.field_type === 'address' && field.details) {
                const d = field.details;
                address = [d.street_address, d.city, d.state, d.zip].filter(Boolean).join(', ');
              }
            }
          }
        }
      }

      return {
        breeze_id: p.id,
        full_name: `${p.force_first_name || p.first_name || ''} ${p.last_name || ''}`.trim(),
        first_name: p.force_first_name || p.first_name || '',
        last_name: p.last_name || '',
        email,
        phone,
        address,
        avatar: p.path && !p.path.includes('generic') ? `https://${SUBDOMAIN}.breezechms.com/${p.path}` : null,
        source: 'breeze',
      };
    });

    return Response.json({ success: true, people: transformed, count: transformed.length });
  } catch (error) {
    console.error(`[BreezeLive] Error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});