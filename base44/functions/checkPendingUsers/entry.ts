import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const args = body.args || body;
    const isScheduledAutomation = Boolean(Deno.env.get("AUTOMATION_SHARED_SECRET")) && args.automation_token === Deno.env.get("AUTOMATION_SHARED_SECRET");

    // Security: Allow admin roles or explicitly configured scheduled automation calls only.
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      const user = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(user?.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    // Fetch all users
    const allUsers = await base44.asServiceRole.entities.User.list('-created_date', 500);
    
    // Find pending users
    const pendingUsers = allUsers.filter(u => u.status === 'pending_approval');
    
    if (pendingUsers.length === 0) {
      return Response.json({ success: true, pending: 0, message: 'No pending users' });
    }

    // Check which pending users we've already notified about (within last 24h)
    const recentNotifs = await base44.asServiceRole.entities.Notificacion.filter(
      { type: 'sistema' }, '-date', 100
    );
    
    const alreadyNotified = new Set();
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    recentNotifs.forEach(n => {
      if (n.message?.includes('necesita aprobación') && new Date(n.date) > oneDayAgo) {
        // Extract email from message
        const match = n.message.match(/\(([^)]+@[^)]+)\)/);
        if (match) alreadyNotified.add(match[1]);
      }
    });

    const newPending = pendingUsers.filter(u => !alreadyNotified.has(u.email));
    
    if (newPending.length === 0) {
      return Response.json({ success: true, pending: pendingUsers.length, new_pending: 0, message: 'All pending users already notified' });
    }

    // Get admins
    const adminUsers = allUsers.filter(u =>
      ['super_admin', 'master_admin', 'admin'].includes(u.role) && u.status !== 'blocked'
    );

    // Notify for each new pending user
    for (const pendingUser of newPending) {
      const userName = pendingUser.full_name || pendingUser.email || 'Nuevo usuario';
      const userEmail = pendingUser.email || '';

      // Email all admins
      const emailPromises = adminUsers.map(admin =>
        base44.asServiceRole.integrations.Core.SendEmail({
          to: admin.email,
          subject: `🔔 Nuevo usuario pendiente de aprobación — ${userName}`,
          body: `<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:24px;background:#171411;color:#fff;border-radius:16px;border:1px solid rgba(209,171,92,0.3)">
            <h1 style="color:#D1AB5C;font-size:22px;margin-bottom:4px">Nuevo Registro Pendiente</h1>
            <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:20px">Un nuevo usuario necesita aprobación para acceder a Nación de Fe.</p>
            <div style="background:rgba(209,171,92,0.08);border:1px solid rgba(209,171,92,0.2);border-radius:12px;padding:16px;margin-bottom:20px">
              <p style="color:#D1AB5C;font-size:14px;font-weight:bold;margin-bottom:4px">${userName}</p>
              <p style="color:rgba(255,255,255,0.5);font-size:12px">${userEmail}</p>
              <p style="color:rgba(255,255,255,0.4);font-size:11px;margin-top:8px">Registrado: ${new Date(pendingUser.created_date).toLocaleString('es-US', { timeZone: 'America/New_York' })}</p>
            </div>
            <p style="color:rgba(255,255,255,0.6);font-size:13px">Ingresa al panel de administración para aprobar o denegar este usuario.</p>
            <hr style="border-color:rgba(209,171,92,0.2);margin:24px 0"/>
            <p style="text-align:center;color:rgba(255,255,255,0.3);font-size:11px">Nación de Fe Michigan — UCDH</p>
          </div>`,
        }).catch(err => console.error(`Failed to email ${admin.email}:`, err))
      );

      // In-app notification for admins
      const notifPromises = adminUsers.map(admin =>
        base44.asServiceRole.entities.Notificacion.create({
          title: 'Nuevo usuario pendiente',
          message: `${userName} (${userEmail}) necesita aprobación para acceder a la plataforma.`,
          type: 'sistema',
          date: new Date().toISOString(),
          read: false,
          user_email: admin.email,
        }).catch(err => console.error(`Failed notif for ${admin.email}:`, err))
      );

      await Promise.all([...emailPromises, ...notifPromises]);
    }

    return Response.json({
      success: true,
      pending: pendingUsers.length,
      new_notified: newPending.length,
      admins_notified: adminUsers.length,
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});