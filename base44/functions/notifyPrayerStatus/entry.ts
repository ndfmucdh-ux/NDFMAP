import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { event, data, old_data } = body;

    // Only allow trigger invocations or admins
    const isTrigger = !!event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (!data || event?.type !== 'update') {
      return Response.json({ skipped: true });
    }

    // Check if praying_count increased (team marked as praying)
    const oldCount = old_data?.praying_count || 0;
    const newCount = data.praying_count || 0;

    if (newCount > oldCount && data.created_by) {
      // Send notification to the prayer requester
      await base44.asServiceRole.entities.Notificacion.create({
        title: "🙏 Están orando por ti",
        message: `${newCount} persona${newCount > 1 ? 's' : ''} está${newCount > 1 ? 'n' : ''} orando por tu petición.`,
        type: "sistema",
        date: new Date().toISOString(),
        user_email: data.created_by,
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});