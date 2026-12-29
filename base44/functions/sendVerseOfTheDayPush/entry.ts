import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json().catch(() => ({}));
        const args = body.args || body;
        const isScheduledAutomation = Boolean(Deno.env.get("AUTOMATION_SHARED_SECRET")) && args.automation_token === Deno.env.get("AUTOMATION_SHARED_SECRET");

        // Security: Allow admin roles or explicitly configured scheduled automation calls only.
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
            const caller = await base44.auth.me();
            if (!['admin', 'master_admin', 'super_admin'].includes(caller?.role)) {
                return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
            }
        } else if (!isScheduledAutomation) {
            return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
        }
        
        // 1. Ask the AI for an inspiring verse and an image prompt
        const today = new Date().toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        
        const verseResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: `Hoy es ${today} (día ${dayOfYear} del año). Dame un versículo bíblico inspirador ÚNICO para HOY — NO repitas versículos populares como Juan 3:16, Jeremías 29:11 o Salmos 23. Busca algo fresco, poco conocido pero poderoso. Puede ser del Antiguo o Nuevo Testamento. Responde en formato JSON con 'verse' (el texto completo del versículo), 'reference' (libro capítulo:versículo) y 'image_prompt' (un prompt muy detallado en inglés para generar una imagen fotorrealista hermosa y cinemática que represente la paz, la naturaleza o la fe acorde a este versículo).`,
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