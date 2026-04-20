import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, history } = await req.json();
    if (!message) {
      return Response.json({ error: 'message is required' }, { status: 400 });
    }

    // Gather context from sermons, devocionales, and events
    const [sermons, devocionales, eventos] = await Promise.all([
      base44.entities.Sermon.list('-created_date', 50).catch(() => []),
      base44.entities.Devocional.filter({ published: true }, '-created_date', 20).catch(() => []),
      base44.entities.Evento.list('-date', 15).catch(() => []),
    ]);

    const sermonContext = sermons.map(s => 
      `• "${s.title}" por ${s.speaker} (${s.date}): ${s.ai_summary || s.category || ''}`
    ).join('\n');

    const devocionalContext = devocionales.slice(0, 10).map(d =>
      `• "${d.title}" (${d.categoria}): ${d.reflexion?.substring(0, 200) || ''}`
    ).join('\n');

    const eventContext = eventos.slice(0, 8).map(e =>
      `• ${e.title} — ${e.date} ${e.time || ''} en ${e.location || 'NDFM'}`
    ).join('\n');

    const historyText = (history || []).slice(-6).map(h =>
      `${h.role === 'user' ? 'Usuario' : 'Asistente'}: ${h.content}`
    ).join('\n');

    const systemPrompt = `Eres el asistente virtual de Nación de Fe Michigan (NDFM), una casa apostólica de avivamiento bajo la cobertura de la Red Apostólica UCDH (Una Casa de Hijos), fundada por los Apóstoles Danny y Damaris Soria, y bajo la cobertura de los Apóstoles Rafael y Claribel Mojica (Red Apostólica FCD).

INFORMACIÓN CLAVE:
- Servicios: Domingos 11:00 AM
- Ubicación: Michigan, USA
- Visión: Discipular naciones, establecer el Reino del Padre en la tierra
- Liderazgo: Ap. Danny Soria (Pastor Principal), Ap. Damaris Soria (Co-Pastora)
- Cobertura: Ap. Rafael Mojica y Ap. Claribel Mojica (Red Apostólica FCD)
- Ministerios: SuperKids, YouthVerse, Hijas del Rey, Hijos del Rey, Matrimonios de Influencia, Casas de Vida, Voluntarios
- La app tiene: devocionales, planes de lectura, sermones, chat comunitario, sistema de oración, testimonios, clases de discipulado

SERMONES Y ENSEÑANZAS RECIENTES:
${sermonContext}

DEVOCIONALES RECIENTES:
${devocionalContext}

PRÓXIMOS EVENTOS:
${eventContext}

INSTRUCCIONES:
- Responde en español, de forma cálida y pastoral
- Usa la información de sermones y devocionales para responder preguntas doctrinales
- Si te preguntan sobre horarios, eventos o ministerios, usa los datos proporcionados
- Si no tienes la información, sugiere contactar a la iglesia directamente
- Mantén respuestas concisas pero completas (máximo 3 párrafos)
- Puedes citar enseñanzas de los apóstoles cuando sea relevante`;

    const fullPrompt = historyText 
      ? `${historyText}\nUsuario: ${message}`
      : message;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: fullPrompt,
      response_json_schema: {
        type: "object",
        properties: {
          reply: { type: "string", description: "The assistant reply in Spanish" },
          suggested_links: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                href: { type: "string" }
              }
            },
            description: "Up to 3 relevant app links"
          }
        },
        required: ["reply"]
      },
      model: "gemini_3_flash",
      add_context_from_internet: false
    });

    // Inject system context via a second call with the system prompt
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `${systemPrompt}\n\n---\nConversación:\n${fullPrompt}\n\nResponde como el asistente de NDFM.`,
      response_json_schema: {
        type: "object",
        properties: {
          reply: { type: "string", description: "The assistant reply in Spanish" },
          suggested_links: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                href: { type: "string" }
              }
            },
            description: "Up to 3 relevant app links to pages like /devocionales, /calendario, /oracion, /sermones, /casas-de-vida etc."
          }
        },
        required: ["reply"]
      }
    });

    return Response.json(aiResponse);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});