import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
        
        const devocional = body.data;
        if (!devocional || !devocional.published) {
            return Response.json({ status: 'ignored' });
        }

        // Obtener todas las suscripciones activas
        const subscriptions = await base44.asServiceRole.entities.SuscripcionDevocional.filter({ activa: true });
        
        const notificationPromises = subscriptions.map(sub => 
            base44.asServiceRole.entities.Notificacion.create({
                user_email: sub.user_email,
                title: "Nuevo Devocional: " + devocional.title,
                message: devocional.subtitulo || "Entra a leer el nuevo devocional del día.",
                type: "devocional",
                date: new Date().toISOString(),
                read: false,
                action_url: `/devocionales?id=${devocional.id}`
            })
        );
        
        // Enviar correo a cada suscriptor
        const host = req.headers.get("host") || "app.base44.com";
        const emailPromises = subscriptions.map(sub => 
            base44.asServiceRole.integrations.Core.SendEmail({
                to: sub.user_email,
                subject: `Nuevo Devocional: ${devocional.title}`,
                body: `Hola,\n\nSe ha publicado un nuevo devocional en Nación de Fe Michigan:\n\n**${devocional.title}**\n${devocional.subtitulo || ''}\n\nPuedes leerlo completo y profundizar en la palabra haciendo clic en el siguiente enlace:\nhttps://${host}/devocionales?id=${devocional.id}\n\n¡Bendiciones!`
            }).catch(e => console.error("Error enviando email:", e))
        );

        await Promise.all([...notificationPromises, ...emailPromises]);

        return Response.json({ success: true, notified: subscriptions.length });
    } catch (error) {
        console.error("Error en notifyDevocional:", error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});