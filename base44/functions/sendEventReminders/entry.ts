import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Obtener fecha de mañana (UTC)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    // Obtener eventos que ocurren mañana
    const eventos = await base44.asServiceRole.entities.Evento.list();
    const eventosManana = eventos.filter(e => e.date && e.date.startsWith(tomorrowStr));

    if (eventosManana.length === 0) return Response.json({ success: true, message: "No events tomorrow" });

    // Obtener todos los registros de eventos
    const registros = await base44.asServiceRole.entities.RegistroEvento.list();

    // Enviar notificaciones a las personas registradas
    for (const evento of eventosManana) {
       const registrosEvento = registros.filter(r => r.evento === evento.title);
       
       for (const registro of registrosEvento) {
           if (registro.email) {
               await base44.asServiceRole.integrations.Core.SendEmail({
                  to: registro.email,
                  subject: `Recordatorio: ${evento.title} es mañana`,
                  body: `Hola ${registro.nombre || ''},\n\nEste es un recordatorio automatizado de que el evento "${evento.title}" se llevará a cabo mañana a las ${evento.time || 'la hora programada'}.\n\nLugar: ${evento.location || 'Nación de Fe Michigan'}\n\n¡Te esperamos!\n\nEquipo NDFM`
               });
           }
       }
       
       // También creamos una notificación global en el sistema
       await base44.asServiceRole.entities.Notificacion.create({
          title: `Recordatorio: ${evento.title}`,
          message: `¡No olvides que mañana tenemos ${evento.title} a las ${evento.time || ''}!`,
          type: "evento",
          date: new Date().toISOString(),
          user_email: "" // Global
       });
    }

    return Response.json({ success: true, eventsReminded: eventosManana.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});