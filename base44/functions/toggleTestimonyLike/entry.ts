import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Members can't edit other people's testimonies, so the like toggle runs here with service role.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { kind, id } = await req.json();
    if (!id || !['text', 'video'].includes(kind)) return Response.json({ error: 'Invalid request' }, { status: 400 });

    const entity = kind === 'video' ? base44.asServiceRole.entities.TestimonioVideo : base44.asServiceRole.entities.Testimonio;
    const record = await entity.get(id);
    if (!record) return Response.json({ error: 'Not found' }, { status: 404 });

    const likedBy = Array.isArray(record.liked_by) ? record.liked_by : [];
    const already = likedBy.includes(user.email);
    const next = already ? likedBy.filter(e => e !== user.email) : [...likedBy, user.email];
    await entity.update(id, { liked_by: next, likes: next.length });
    return Response.json({ liked: !already, likes: next.length, liked_by: next });
  } catch (error) {
    console.error('toggleTestimonyLike failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}