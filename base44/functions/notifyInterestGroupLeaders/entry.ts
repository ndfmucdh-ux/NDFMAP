import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { talentoForm } = await req.json();
        
        await base44.asServiceRole.integrations.Core.SendEmail({
            to: "admin@ndfm.org", // Envía correo a líderes
            subject: "Nuevo talento registrado en NDFM",
            body: `Hola Equipo,\n\nUn usuario ha registrado sus talentos:\n\nNombre: ${talentoForm.user_name}\nEmail: ${talentoForm.user_email}\nTalentos: ${talentoForm.talents.join(', ')}\nDisponibilidad: ${talentoForm.availability}\nTeléfono: ${talentoForm.phone}\n\n¡Comuníquense con esta persona pronto!`
        });

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});