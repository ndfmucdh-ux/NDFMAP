import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { data, event } = await req.json();

    // Only allow trigger invocations or admins
    const isTrigger = !!event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin', 'pastor'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (!data || !data.texto) {
      return Response.json({ success: false, message: "No prayer text" });
    }

    const peticion = data;
    const userEmail = peticion.created_by || null;
    if (!userEmail) {
      return Response.json({ success: false, message: "No user email" });
    }

    // Generate personalized reflection using AI
    const reflection = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un consejero espiritual cálido de la iglesia Nación de Fe Michigan. 
Un miembro acaba de enviar una petición de oración:

Categoría: ${peticion.categoria || 'General'}
Petición: "${peticion.texto}"
Nombre: ${peticion.nombre || 'Un hermano/a'}

Genera una reflexión espiritual personalizada y reconfortante que:
1. Reconozca su situación con empatía
2. Incluya 1-2 versículos bíblicos directamente relevantes a su petición
3. Ofrezca una palabra de ánimo pastoral
4. Sea breve pero profunda (máximo 3 párrafos)

Responde en español. Sé cálido, pastoral y genuino.`,
      response_json_schema: {
        type: "object",
        properties: {
          reflection: { type: "string" },
          verse_reference: { type: "string" },
          verse_text: { type: "string" },
          color: { type: "string", enum: ["gold", "blue", "green", "purple", "rose"] }
        }
      }
    });

    // Create AiInsight for the user
    await base44.asServiceRole.entities.AiInsight.create({
      user_email: userEmail,
      type: "prayer_reflection",
      title: `Reflexión sobre tu petición de oración`,
      content: reflection.reflection,
      verse: reflection.verse_reference ? `${reflection.verse_reference}: ${reflection.verse_text}` : "",
      color: reflection.color || "purple",
      read: false,
      date: new Date().toISOString(),
    });

    // Send in-app notification
    await base44.asServiceRole.entities.Notificacion.create({
      title: "💜 Reflexión para tu petición de oración",
      message: `Hemos preparado una reflexión personalizada basada en tu petición. Revisa tus insights espirituales.`,
      type: "sistema",
      date: new Date().toISOString(),
      user_email: userEmail,
      read: false,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("onPrayerRequestReflection error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});