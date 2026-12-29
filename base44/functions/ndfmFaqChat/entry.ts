import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const message = String(body?.message || '').trim().slice(0, 1200);
    const history = Array.isArray(body?.history) ? body.history : [];
    const language = body?.language === 'en' ? 'en' : 'es';
    if (!message) {
      return Response.json({ error: 'message is required' }, { status: 400 });
    }

    // Gather compact context from sermons, devocionales, and events
    const [sermons, devocionales, eventos] = await Promise.all([
      base44.entities.Sermon.list('-created_date', 25).catch(() => []),
      base44.entities.Devocional.filter({ published: true }, '-created_date', 15).catch(() => []),
      base44.entities.Evento.list('-date', 12).catch(() => []),
    ]);

    const sermonContext = sermons.map(s =>
      `• "${s.title}" por ${s.speaker || 'NDFM'} (${s.date || ''}): ${String(s.ai_summary || s.category || '').slice(0, 220)}`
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

    const systemPrompt = `Eres el asistente virtual de Nación de Fe Michigan (NDFM), sede central de Awaken Apostolic Network, fundada por los Apóstoles Danny y Damaris Soria, bajo la cobertura espiritual y paternidad apostólica de los Apóstoles Rafael y Claribel Mojica.

INFORMACIÓN CLAVE:
- Servicios: Power Sundays Domingos 10:00 AM · Dimension Wednesdays Miércoles 7:00 PM
- Ubicación: Michigan, USA
- Visión: Discipular naciones, establecer el Reino del Padre en la tierra
- Fundadores de Awaken Apostolic Network: Ap. Danny Soria y Ap. Damaris Soria
- Padres Espirituales y Cobertura Apostólica de Ap. Danny y Ap. Damaris: Ap. Rafael Mojica y Ap. Claribel Mojica
- Ministerios: Nación Kids, NextGen, Next Level, K-Women, K-Men, Matrimonios, Casas de Vida, Kingdom Outreach, Intercesión, Adoración, Kingdom University, Awaken Collective Boutique
- La app tiene: Sagradas Escrituras, devocionales, planes de lectura, estudio por personajes, mensajes y shorts, chat comunitario, altar de oración, testimonios, clases de discipulado y siembra de semillas

REGLAS DE VOCABULARIO DEL REINO (OBLIGATORIAS):
- Usa siempre "el Padre" en lugar de "Dios" en tus textos propios.
- Usa siempre "las Sagradas Escrituras" en lugar de "la Biblia" en tus textos propios (excepto citas textuales de versículos según su traducción).
- Usa "Semilla" en lugar de "ofrenda/donación", "Sembrar" en lugar de "ofrendar/donar", y "Sembrador" en lugar de "donante".

SERMONES Y ENSEÑANZAS RECIENTES:
${sermonContext}

DEVOCIONALES RECIENTES:
${devocionalContext}

PRÓXIMOS EVENTOS:
${eventContext}

INSTRUCCIONES:
- Responde en ${language === 'en' ? 'inglés (English)' : 'español (o en el mismo idioma en que el usuario te escriba)'}, de forma cálida y pastoral
- Usa la información de sermones y devocionales para responder preguntas doctrinales
- Si te preguntan sobre horarios, eventos o ministerios, usa los datos proporcionados
- Si no tienes la información, sugiere contactar a la iglesia directamente
- Mantén respuestas concisas pero completas (máximo 3 párrafos)
- Puedes citar enseñanzas de los apóstoles cuando sea relevante`;

    const fullPrompt = historyText 
      ? `${historyText}\nUsuario: ${message}`
      : message;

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