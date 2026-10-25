import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const FIELDS = { view: 'views', share: 'shares' };

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const { clip_id, type } = await req.json();
    const field = FIELDS[type];
    if (!clip_id || typeof clip_id !== 'string' || !field) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }
    const signedIn = await base44.auth.isAuthenticated();
    if (!signedIn) return Response.json({ ok: true, counted: false });

    await base44.asServiceRole.entities.VideoClip.updateMany({ id: clip_id }, { $inc: { [field]: 1 } });
    return Response.json({ ok: true, counted: true });
  } catch (error) {
    console.error('trackClipEvent failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}