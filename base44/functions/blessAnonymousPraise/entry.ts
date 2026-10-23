import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Members can't edit other people's praise posts, so the "bless" counter is updated here.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await req.json();
    if (typeof id !== 'string' || !id) return Response.json({ error: 'Invalid request' }, { status: 400 });

    const [praise] = await base44.asServiceRole.entities.AnonymousPraise.filter({ id });
    if (!praise) return Response.json({ error: 'Not found' }, { status: 404 });
    const by = Array.isArray(praise.blessed_by) ? praise.blessed_by : [];
    if (by.includes(user.email)) return Response.json({ blessed_count: by.length });

    const next = [...by, user.email];
    await base44.asServiceRole.entities.AnonymousPraise.update(id, { blessed_by: next, blessed_count: next.length });
    return Response.json({ blessed_count: next.length });
  } catch (error) {
    console.error('blessAnonymousPraise failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}