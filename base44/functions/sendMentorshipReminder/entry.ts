import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Get all active mentorship solicitudes
    const solicitudes = await base44.asServiceRole.entities.MentoriaSolicitud.filter({ status: 'activa' });
    
    // Get all upcoming sessions (within next 24 hours)
    const sessions = await base44.asServiceRole.entities.MentoriaSesion.list("-date", 500);
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    let emailsSent = 0;

    for (const sess of sessions) {
      if (!sess.date) continue;
      const sessDate = new Date(sess.date);
      
      // Check if session is within next 24 hours
      if (sessDate > now && sessDate <= in24h) {
        // Find the related solicitud
        const solicitud = solicitudes.find(s => s.id === sess.solicitud_id);
        if (!solicitud) continue;

        const dateStr = sessDate.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        // Send reminder to mentee
        if (solicitud.user_email) {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: solicitud.user_email,
            subject: "⏰ Recordatorio: Sesión de Mentoría Mañana",
            body: `<div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #171411; color: white; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #D1AB5C, #A6801C); padding: 30px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px; color: #171411;">Sesión de Mentoría</h1>
              </div>
              <div style="padding: 30px;">
                <p style="color: rgba(255,255,255,0.8); font-size: 16px;">Hola <strong>${solicitud.user_name}</strong>,</p>
                <p style="color: rgba(255,255,255,0.7); font-size: 15px;">Tienes una sesión de mentoría programada para <strong style="color: #D1AB5C;">${dateStr}</strong> con tu mentor <strong>${solicitud.mentor_name || 'tu mentor asignado'}</strong>.</p>
                <p style="color: rgba(255,255,255,0.6); font-size: 14px;">Prepárate orando y revisando tus metas. ¡El Padre te está formando!</p>
                ${sess.notes ? `<div style="background: rgba(209,171,92,0.1); border-left: 3px solid #D1AB5C; padding: 15px; border-radius: 8px; margin-top: 20px;"><p style="color: rgba(255,255,255,0.7); font-size: 14px; margin: 0;"><em>Notas: ${sess.notes}</em></p></div>` : ''}
              </div>
              <div style="padding: 20px; text-align: center; border-top: 1px solid rgba(255,255,255,0.1);">
                <p style="color: rgba(255,255,255,0.3); font-size: 12px;">Nación de Fe Michigan — UCDH</p>
              </div>
            </div>`
          });
          emailsSent++;
        }

        // Send reminder to mentor
        if (solicitud.mentor_email) {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: solicitud.mentor_email,
            subject: "⏰ Recordatorio: Sesión de Mentoría Mañana",
            body: `<div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #171411; color: white; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #D1AB5C, #A6801C); padding: 30px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px; color: #171411;">Recordatorio para Mentor</h1>
              </div>
              <div style="padding: 30px;">
                <p style="color: rgba(255,255,255,0.8); font-size: 16px;">Hola <strong>${solicitud.mentor_name}</strong>,</p>
                <p style="color: rgba(255,255,255,0.7); font-size: 15px;">Tienes una sesión de mentoría con <strong style="color: #D1AB5C;">${solicitud.user_name}</strong> programada para <strong>${dateStr}</strong>.</p>
                <p style="color: rgba(255,255,255,0.6); font-size: 14px;">Recuerda preparar los materiales y orar por tu aprendiz.</p>
              </div>
              <div style="padding: 20px; text-align: center; border-top: 1px solid rgba(255,255,255,0.1);">
                <p style="color: rgba(255,255,255,0.3); font-size: 12px;">Nación de Fe Michigan — UCDH</p>
              </div>
            </div>`
          });
          emailsSent++;
        }
      }
    }

    return Response.json({ success: true, emailsSent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});