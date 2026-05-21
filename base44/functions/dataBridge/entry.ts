import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } });
  }
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));
    const { entity, filter = {}, sort = '-created_date', limit = 1000 } = body;
    if (!entity) return Response.json({ error: 'entity name is required' }, { status: 400 });

    let all = [];
    const batch1 = await base44.asServiceRole.entities[entity].list(sort, 500);
    all = [...batch1];
    if (batch1.length === 500) {
      const batch2 = await base44.asServiceRole.entities[entity].list(sort === '-created_date' ? 'created_date' : sort, 500);
      const ids = new Set(all.map(r => r.id));
      batch2.forEach(r => { if (!ids.has(r.id)) all.push(r); });
    }

    // Apply simple field filters
    if (Object.keys(filter).length > 0) {
      all = all.filter(r => Object.entries(filter).every(([k, v]) => 
        typeof v === 'string' ? r[k]?.toLowerCase().includes(v.toLowerCase()) : r[k] === v
      ));
    }

    // Strip internal fields
    const clean = all.map(({ id, created_date, updated_date, created_by, ...rest }) => rest);

    return new Response(JSON.stringify({ success: true, entity, count: clean.length, data: clean }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
});