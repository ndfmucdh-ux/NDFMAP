import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { solicitud_id, chat_history, session_notes, prayer_requests, mentee_name, area } = body;

    // Build context from chat, sessions, and prayer requests
    const chatContext = (chat_history || []).slice(-20).map(m => `${m.user_name}: ${m.text}`).join('\n');
    const sessionContext = (session_notes || []).map(s => `Sesión ${s.date}: ${s.notes || ''} | Temas: ${s.topics || ''} | Próximos pasos: ${s.next_steps || ''}`).join('\n');
    const prayerContext = (prayer_requests || []).map(p => `Petición (${p.categoria || 'general'}): ${p.texto}`).join('\n');

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un asistente pastoral de IA para el programa de mentoría de Nación de Fe Michigan, una iglesia cristiana.

CONTEXTO DEL PROCESO DE MENTORÍA:
- Mentoreado: ${mentee_name || 'Miembro'}
- Área: ${area || 'Crecimiento Espiritual'}

HISTORIAL DE CHAT RECIENTE:
${chatContext || '(Sin mensajes aún)'}

NOTAS DE SESIONES ANTERIORES:
${sessionContext || '(Sin sesiones registradas)'}

PETICIONES DE ORACIÓN DEL MENTOREADO:
${prayerContext || '(Sin peticiones)'}

INSTRUCCIONES:
Analiza TODO el contexto y genera:
1. Un RESUMEN del progreso espiritual del mentoreado basado en las conversaciones y sesiones.
2. 3-5 VERSÍCULOS BÍBLICOS específicos y relevantes para la situación actual del mentoreado (basándote en sus peticiones de oración, temas de sesiones, y conversaciones).
3. 3 TEMAS SUGERIDOS para la próxima sesión de mentoría, con razón de por qué cada uno es importante ahora.
4. 1-2 ALERTAS PASTORALES si detectas señales de que el mentoreado necesita atención especial (ej: crisis, desánimo, dudas profundas). Si no hay alertas, indica que todo va bien.
5. Una ORACIÓN PERSONALIZADA breve para el mentoreado.

Responde en español. Sé cálido, pastoral y específico — no genérico.`,
      response_json_schema: {
        type: "object",
        properties: {
          progress_summary: { type: "string", description: "Resumen del progreso espiritual" },
          suggested_verses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                reference: { type: "string" },
                text: { type: "string" },
                why: { type: "string" }
              }
            }
          },
          next_session_topics: {
            type: "array",
            items: {
              type: "object",
              properties: {
                topic: { type: "string" },
                reason: { type: "string" },
                suggested_activity: { type: "string" }
              }
            }
          },
          pastoral_alerts: {
            type: "array",
            items: {
              type: "object",
              properties: {
                level: { type: "string", enum: ["info", "warning", "urgent"] },
                message: { type: "string" }
              }
            }
          },
          personalized_prayer: { type: "string" },
          overall_health: { type: "string", enum: ["excellent", "good", "needs_attention", "urgent"] }
        }
      }
    });

    return Response.json(result);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});