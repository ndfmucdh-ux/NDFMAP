import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // 1. Ask the AI for an inspiring verse and an image prompt
        const verseResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: "Dame un versículo bíblico inspirador para el día de hoy. Responde estrictamente en formato JSON con 'verse' (el texto), 'reference' (libro y capítulo) y 'image_prompt' (un prompt muy detallado en inglés para generar una imagen fotorrealista hermosa y cinemática que represente la paz, la naturaleza o la fe acorde a este versículo).",
            response_json_schema: {
                type: "object",
                properties: {
                    verse: {type: "string"},
                    reference: {type: "string"},
                    image_prompt: {type: "string"}
                }
            }
        });
        
        // 2. Generate a beautiful real-life coordinated image
        const imgResult = await base44.asServiceRole.integrations.Core.GenerateImage({
            prompt: `Cinematic photography, photorealistic, 8k resolution, highly detailed, beautiful lighting. ${verseResult.image_prompt}`
        });
        
        // 3. Dispatch a global notification for all users
        // Base44 frontend components like Nav.jsx poll the Notificacion entity
        await base44.asServiceRole.entities.Notificacion.create({
            title: `Versículo del Día: ${verseResult.reference}`,
            message: `"${verseResult.verse}"\n\n— Toca para reflexionar en esta promesa.`,
            type: "devocional",
            image_url: imgResult.url,
            read: false,
            date: new Date().toISOString()
        });
        
        return Response.json({ success: true, verse: verseResult.reference, image: imgResult.url });
    } catch (error) {
        console.error(error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});