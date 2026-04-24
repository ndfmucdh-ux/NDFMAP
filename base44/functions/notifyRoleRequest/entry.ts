import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { action, requestId, requestData } = await req.json();

    if (action === 'create') {
      // Create the role request
      const roleRequest = await base44.asServiceRole.entities.RoleRequest.create(requestData);

      // Notify all admins via Notificacion entity
      const allUsers = await base44.asServiceRole.entities.User.list("-created_date", 5000);
      const admins = allUsers.filter(u => ['admin', 'master_admin', 'super_admin'].includes(u.role));

      const ROLE_LABELS = {
        admin: 'Administrador Completo',
        group_leader: 'Líder de Grupo',
        casa_vida_leader: 'Líder Casa de Vida',
        mentor: 'Mentor',
        pastoral_care: 'Cuidado Pastoral'
      };

      for (const admin of admins) {
        await base44.asServiceRole.entities.Notificacion.create({
          title: 'Nueva Solicitud de Rol',
          message: `${requestData.user_name} ha solicitado el rol de ${ROLE_LABELS[requestData.requested_role] || requestData.requested_role}. Razón: ${requestData.reason}`,
          type: 'sistema',
          date: new Date().toISOString(),
          user_email: admin.email,
          sent_by: requestData.user_email
        });
      }

      return Response.json({ success: true, roleRequest });
    }

    if (action === 'review') {
      // Only admin roles can review
      if (!['admin', 'master_admin', 'super_admin'].includes(user.role)) return Response.json({ error: 'Forbidden' }, { status: 403 });

      const { status } = requestData;
      const roleReq = await base44.asServiceRole.entities.RoleRequest.update(requestId, {
        status,
        reviewed_by: user.email,
        review_date: new Date().toISOString()
      });

      // If approved, update the user's role
      if (status === 'approved') {
        const targetUsers = await base44.asServiceRole.entities.User.filter({ email: roleReq.user_email });
        const targetUser = targetUsers[0];
        if (targetUser) {
          await base44.asServiceRole.entities.User.update(targetUser.id, { role: roleReq.requested_role });
        }
      }

      // Notify the requester
      const ROLE_LABELS = {
        admin: 'Administrador Completo',
        group_leader: 'Líder de Grupo',
        casa_vida_leader: 'Líder Casa de Vida',
        mentor: 'Mentor',
        pastoral_care: 'Cuidado Pastoral'
      };

      await base44.asServiceRole.entities.Notificacion.create({
        title: status === 'approved' ? '¡Solicitud Aprobada!' : 'Solicitud Denegada',
        message: status === 'approved'
          ? `Tu solicitud para el rol de ${ROLE_LABELS[roleReq.requested_role]} ha sido aprobada. Ya tienes acceso a las funciones correspondientes.`
          : `Tu solicitud para el rol de ${ROLE_LABELS[roleReq.requested_role]} ha sido denegada.`,
        type: 'sistema',
        date: new Date().toISOString(),
        user_email: roleReq.user_email,
        sent_by: user.email
      });

      return Response.json({ success: true, roleRequest: roleReq });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});