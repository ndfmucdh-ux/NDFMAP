import { createClientFromRequest } from 'npm:@base44/sdk@0.8.24';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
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