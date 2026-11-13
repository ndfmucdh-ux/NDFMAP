import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public list of published clips (same content every visitor can already watch).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { category, ids, limit } = await req.json().catch(() => ({}));
    const query = { published: true };
    if (category && typeof category === 'string') query.category = category;
    if (Array.isArray(ids)) query.id = { $in: ids.filter((i) => typeof i === 'string').slice(0, 200) };
    const max = Math.min(Number(limit) || 100, 100);
    const clips = await base44.asServiceRole.entities.VideoClip.filter(query, '-created_date', max);
    return Response.json({ clips });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}