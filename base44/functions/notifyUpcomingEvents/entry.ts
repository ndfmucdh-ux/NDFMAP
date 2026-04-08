import { createClientFromRequest } from 'npm:@base44/sdk@0.8.24';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Ejecución diaria: buscar eventos programados para el día siguiente
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateString = tomorrow.toISOString().split('T')[0];
        
        const eventos = await base44.asServiceRole.entities.Evento.filter({ date: dateString });
        let notificacionesCreadas = 0;
        
        for (const evento of eventos) {
            // Buscar usuarios registrados a este evento específico
            const registros = await base44.asServiceRole.entities.RegistroEvento.filter({ evento: evento.title });
            
            for (const registro of registros) {
                // 1. Crear notificación en la app (Campanita)
                await base44.asServiceRole.entities.Notificacion.create({
                    title: `Recordatorio: ${evento.title}`,
                    message: `Tu evento es mañana a las ${evento.time || 'la hora programada'} en ${evento.location || 'NDFM'}. ¡Te esperamos!`,
                    type: "evento",
                    date: new Date().toISOString(),
                    read: false,
                    user_email: registro.email
                });
                notificacionesCreadas++;

                // 2. Enviar email como aviso directo
                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: registro.email,
                    subject: `Recordatorio de Evento: ${evento.title}`,
                    body: `Hola ${registro.nombre},\n\nTe recordamos que el evento "${evento.title}" al que te registraste es mañana.\n\nLugar: ${evento.location || 'NDFM'}\nHora: ${evento.time || 'Por definir'}\n\n¡Nos vemos pronto!`
                });
            }
        }
        
        return Response.json({ success: true, procesados: notificacionesCreadas, message: "Recordatorios enviados exitosamente." });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});