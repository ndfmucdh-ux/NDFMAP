import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { sermon_title, sermon_series, main_scripture, theme } = body;

    if (!sermon_title && !theme && !main_scripture) {
      return Response.json({ error: 'Provide at least a sermon title, theme, or scripture' }, { status: 400 });
    }

    // Fetch recent services for context
    let recentSongs = [];
    try {
      const recentServices = await base44.entities.ServicioSemanal.list('-date', 10);
      recentServices.forEach(s => {
        (s.worship_songs || []).forEach(song => {
          if (song.title && !recentSongs.find(rs => rs.title === song.title)) {
            recentSongs.push({ title: song.title, key: song.key || '' });
          }
        });
      });
    } catch(e) {}

    const prompt = `Eres un director de adoración y producción de una iglesia cristiana contemporánea. Basándote en la siguiente información del servicio, sugiere elementos creativos. Responde en español.

Información del Servicio:
- Título del Mensaje: ${sermon_title || 'No especificado'}
- Serie: ${sermon_series || 'No especificado'}
- Escritura Principal: ${main_scripture || 'No especificada'}
- Tema/Enfoque: ${theme || 'No especificado'}

Canciones usadas recientemente (evita repetir demasiado):
${recentSongs.slice(0, 10).map(s => `- ${s.title} (${s.key})`).join('\n') || 'Sin datos'}

Genera exactamente este JSON con sugerencias:`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          songs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                artist: { type: "string" },
                key: { type: "string" },
                reason: { type: "string" }
              }
            },
            description: "5 canciones sugeridas para adoración, con razón de por qué encajan"
          },
          lighting: {
            type: "object",
            properties: {
              worship_color: { type: "string", description: "Color hexadecimal para adoración" },
              sermon_color: { type: "string", description: "Color hexadecimal para el mensaje" },
              altar_color: { type: "string", description: "Color hexadecimal para altar call" },
              notes: { type: "string", description: "Notas generales de iluminación" }
            }
          },
          backgrounds: {
            type: "array",
            items: {
              type: "object",
              properties: {
                moment: { type: "string", description: "Momento del servicio" },
                description: { type: "string", description: "Descripción visual del fondo sugerido" },
                style: { type: "string", description: "Estilo: motion, still, video, gradient" }
              }
            },
            description: "Fondos sugeridos para diferentes momentos"
          },
          run_of_show_suggestion: {
            type: "array",
            items: {
              type: "object",
              properties: {
                item: { type: "string" },
                duration_min: { type: "number" },
                notes: { type: "string" }
              }
            },
            description: "Sugerencia de orden del servicio"
          },
          creative_notes: { type: "string", description: "Notas creativas adicionales para el equipo de producción" }
        }
      }
    });

    return Response.json(result);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});