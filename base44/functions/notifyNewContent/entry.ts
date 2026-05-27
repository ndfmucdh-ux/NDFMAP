import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        const payload = await req.json();
        const { event, data } = payload;

        // Only allow trigger invocations or admins
        const isTrigger = !!event?.type;
        if (!isTrigger) {
            const user = await base44.auth.me().catch(() => null);
            if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
                return Response.json({ error: 'Forbidden' }, { status: 403 });
            }
        }

        if (!data || !event) {
             return Response.json({ error: "Payload inválido" }, { status: 400 });
        }
        
        let title = "";
        let message = "";
        let type = "mensaje";
        
        if (event.entity_name === "Devocional") {
            title = `Nuevo Devocional: ${data.title}`;
            message = "Un líder ha publicado un nuevo devocional. Entra a tu hub de mensajes para leerlo y fortalecer tu fe.";
            type = "mensaje";
        } else if (event.entity_name === "Noticia") {
            title = `Nueva Noticia: ${data.title}`;
            message = "¡Mantente al tanto! Hemos publicado una nueva actualización importante para la familia NDFM.";
            type = "sistema";
        } else {
             return Response.json({ success: true, message: "Entidad no configurada para alertas" });
        }

        // Crear una notificación global (user_email vacío = todos los usuarios la verán)
        await base44.asServiceRole.entities.Notificacion.create({
            title,
            message,
            type,
            date: new Date().toISOString(),
            read: false,
            user_email: "" // Enviado a todos
        });
        
        return Response.json({ success: true, message: "Notificación global enviada." });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});