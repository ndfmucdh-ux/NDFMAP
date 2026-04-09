import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const payload = await req.json();
        const base44 = createClientFromRequest(req);
        
        const { event, data } = payload;
        
        if (event.type === 'create' && data.voluntario_email) {
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: data.voluntario_email,
                subject: "Nuevo Turno de Voluntariado Asignado - NDFM",
                body: `Hola,\n\nSe te ha asignado un nuevo turno de servicio en el área de ${data.area}.\n\nDetalles del turno:\nFecha: ${data.date}\nHora: ${data.time || 'No especificada'}\n\nGracias por servir y ser parte del equipo NDFM.\n\nBendiciones,\nLiderazgo NDFM`
            });
        }
        
        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});