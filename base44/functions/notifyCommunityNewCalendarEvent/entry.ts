import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    // Only allow trigger invocations or admins
    const isTrigger = !!body?.event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (body.event?.type === 'sync') return Response.json({ success: true });

    await base44.asServiceRole.entities.Notificacion.create({
      title: "Actualización de Calendario",
      message: "Se ha registrado o modificado un evento en el calendario de la comunidad NDFM.",
      type: "evento",
      date: new Date().toISOString(),
      user_email: "" // Vacío para que llegue a todos
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});