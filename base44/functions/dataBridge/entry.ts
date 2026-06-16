import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Restrict CORS to known NDFM origins (prevents data leakage to arbitrary sites)
const ALLOWED_ORIGINS = [
  'https://naciondefe.com',
  'https://www.naciondefe.com',
  'https://naciondefemichigan.base44.app',
];

// ═══ SECURITY: Entity allowlist ═══
// dataBridge runs with service role (bypasses RLS). Without an allowlist, an admin
// could dump ANY entity — including User PII, Donacion financials, pastoral crisis
// alerts, and private prayer requests. Only non-sensitive, shareable entities are
// permitted here. Sensitive entities are intentionally excluded.
const ALLOWED_ENTITIES = new Set([
  'SharedItem', 'Evento', 'Sermon', 'Devocional', 'Noticia', 'Ministerio',
  'CasaDeVida', 'PlanLectura', 'RutaAprendizaje', 'RetoEspiritual',
  'ClaseDiscipulado', 'SeriePredicacion', 'Predicador', 'Testimonio',
  'StoreProduct', 'Encuesta', 'Formulario', 'BibliotecaMedia',
]);
function corsHeadersFor(req) {
  const origin = req.headers.get('Origin') || '';
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

Deno.serve(async (req) => {
  const cors = corsHeadersFor(req);
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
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
    if (!ALLOWED_ENTITIES.has(entity)) {
      console.warn(`[dataBridge] BLOCKED export of non-allowlisted entity "${entity}" by ${user.email}`);
      return Response.json({ error: 'Entity not permitted for export' }, { status: 403 });
    }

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
      headers: { 'Content-Type': 'application/json', ...cors }
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
});