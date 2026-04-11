import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Find events happening tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];

        const events = await base44.asServiceRole.entities.Evento.filter({ date: tomorrowStr });
        let sentCount = 0;

        for (const ev of events) {
            // Find all registrations for this event
            const registrations = await base44.asServiceRole.entities.RegistroEvento.filter({ evento: ev.title });
            
            for (const reg of registrations) {
                // Send email reminder
                if (reg.email) {
                    await base44.asServiceRole.integrations.Core.SendEmail({
                        to: reg.email,
                        subject: `Recordatorio: ${ev.title} es mañana`,
                        body: `Hola ${reg.nombre},\n\nTe recordamos que el evento "${ev.title}" se llevará a cabo mañana a las ${ev.time || 'una hora por definir'}.\n\nLugar: ${ev.location || 'Nación de Fe Michigan'}\n\n¡Te esperamos con mucha alegría!\n\nBendiciones.`
                    });
                    sentCount++;
                }
            }
        }

        return Response.json({ success: true, reminders_sent: sentCount });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});