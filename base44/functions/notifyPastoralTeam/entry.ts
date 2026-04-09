import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const payload = await req.json();
        const base44 = createClientFromRequest(req);
        
        const { event, data } = payload;
        
        if (event.type === 'create') {
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: "pastores@naciondefe.com",
                subject: `Nueva Petición de Oración: ${data.categoria}`,
                body: `Se ha registrado una nueva petición de oración en la plataforma.\n\nDe: ${data.anonimo ? 'Anónimo' : (data.nombre || 'Anónimo')}\nCategoría: ${data.categoria}\nPetición: ${data.texto}\n\nPor favor, unámonos en oración por esta necesidad.`
            });
        }
        
        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});