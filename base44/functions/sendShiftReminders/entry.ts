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
      const caller = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(caller?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    // Calcular la fecha de mañana sumando 24 horas a la fecha actual (UTC)
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    // Obtener los turnos creados para el día de mañana
    const turnos = await base44.asServiceRole.entities.TurnoVoluntario.filter({
      date: tomorrowStr
    });

    // Filtrar los que ya tienen un voluntario asignado
    const turnosAsignados = turnos.filter(t => t.voluntario_email && t.voluntario_email.trim() !== "");

    let notificacionesEnviadas = 0;

    for (const turno of turnosAsignados) {
      // Crear la notificación in-app para el voluntario
      await base44.asServiceRole.entities.Notificacion.create({
        title: `Recordatorio de Servicio: ${turno.area}`,
        message: `¡Hola! Te recordamos que mañana (${turno.date}) a las ${turno.time} tienes tu turno de servicio en el área de ${turno.area}. ¡Gracias por tu corazón dispuesto!`,
        type: "sistema",
        date: new Date().toISOString(),
        read: false,
        user_email: turno.voluntario_email
      });

      // Also send email reminder
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: turno.voluntario_email,
          subject: `⛪ Recordatorio: Turno de servicio mañana — ${turno.area}`,
          body: `<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:24px;background:#171411;color:#fff;border-radius:16px;border:1px solid rgba(209,171,92,0.3)">
            <h1 style="color:#D1AB5C;font-size:22px;margin-bottom:8px">Recordatorio de Servicio</h1>
            <p style="color:rgba(255,255,255,0.7);font-size:15px;line-height:1.8">
              ¡Hola! Te recordamos que <strong>mañana ${turno.date}</strong> a las <strong>${turno.time}</strong> tienes tu turno de servicio en el área de <strong>${turno.area}</strong>.
            </p>
            <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-top:16px">¡Gracias por tu corazón dispuesto! — Nación de Fe Michigan</p>
          </div>`
        });
      } catch (emailErr) {
        console.error('Email send failed for', turno.voluntario_email, emailErr.message);
      }

      notificacionesEnviadas++;
    }

    return Response.json({ 
      success: true, 
      message: `Revisados ${turnos.length} turnos. Se enviaron ${notificacionesEnviadas} recordatorios para el día ${tomorrowStr}.`
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});