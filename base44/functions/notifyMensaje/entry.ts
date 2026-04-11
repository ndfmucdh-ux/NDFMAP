import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
        
        const sermon = body.data;
        if (!sermon) {
            return Response.json({ status: 'ignored' });
        }

        // Send to all users (assuming we notify everyone for new messages)
        const allUsers = await base44.asServiceRole.entities.User.list();
        const host = req.headers.get("host") || "app.base44.com";
        
        const notificationPromises = allUsers.map(u => 
            base44.asServiceRole.entities.Notificacion.create({
                user_email: u.email,
                title: "Nuevo Mensaje: " + sermon.title,
                message: `El predicador ${sermon.speaker} ha compartido un nuevo mensaje.`,
                type: "predicacion",
                date: new Date().toISOString(),
                read: false,
                action_url: `/blog-predicaciones?sermon=${sermon.id}`
            })
        );
        
        // Emular envío de push / emails (Para no exceder la cuota masivamente, se envía solo un log y notificación in-app)
        console.log(`Notificando a ${allUsers.length} usuarios sobre el mensaje: ${sermon.title}`);
        
        // Opcional: Enviar email a usuarios con notificaciones activadas
        const subscribedUsers = allUsers.filter(u => u.notif_eventos !== false);
        const emailPromises = subscribedUsers.map(u => 
            base44.asServiceRole.integrations.Core.SendEmail({
                to: u.email,
                subject: `Nuevo Mensaje Publicado: ${sermon.title}`,
                body: `Hola ${u.full_name || 'familia'},\n\nAcabamos de subir un nuevo mensaje que bendecirá tu vida:\n\n**${sermon.title}** por ${sermon.speaker}\n\nMíralo aquí:\nhttps://${host}/blog-predicaciones?sermon=${sermon.id}\n\nCon amor,\nNación de Fe Michigan`
            }).catch(e => console.error("Error enviando email:", e))
        );

        await Promise.all([...notificationPromises, ...emailPromises]);

        return Response.json({ success: true, notified: allUsers.length });
    } catch (error) {
        console.error("Error en notifyMensaje:", error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});