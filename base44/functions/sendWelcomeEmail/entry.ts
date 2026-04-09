import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Revisar usuarios creados en los últimos 5 minutos (evitar enviar correos duplicados)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
        
        const allUsers = await base44.asServiceRole.entities.User.list();
        const recentUsers = allUsers.filter(u => u.created_date >= fiveMinutesAgo);
        
        for (const user of recentUsers) {
            if (user.email) {
                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: user.email,
                    subject: "¡Bienvenido a Nación de Fe Michigan!",
                    body: `Hola ${user.full_name || 'familia'},\n\nNos alegra mucho tenerte en nuestra plataforma digital. Aquí podrás conectar con nuestra iglesia, ver los mensajes, registrarte en eventos, unirte a grupos pequeños y mucho más.\n\nBendiciones,\nEquipo NDFM`
                });
            }
        }
        
        return Response.json({ success: true, processed: recentUsers.length });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});