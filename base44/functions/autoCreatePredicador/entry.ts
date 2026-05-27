import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    // Only allow trigger invocations or admins
    const isTrigger = !!payload?.event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const sermon = payload.data;

    if (!sermon || !sermon.speaker) return Response.json({ success: true, message: "No speaker" });
    
    const predicadores = await base44.asServiceRole.entities.Predicador.filter({ name: sermon.speaker });
    if (predicadores.length === 0) {
      await base44.asServiceRole.entities.Predicador.create({
        name: sermon.speaker,
        role: "Predicador Invitado",
        bio: "Biografía pendiente de actualización.",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
        messages: 1
      });
    } else {
      const p = predicadores[0];
      await base44.asServiceRole.entities.Predicador.update(p.id, {
        messages: (p.messages || 0) + 1
      });
    }
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});