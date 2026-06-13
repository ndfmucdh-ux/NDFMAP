import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { context_type, context_data } = await req.json();

  // Gather user's recent activity for semantic context
  const [notes, sermons, devocionales, retos, peticiones, existingInsights] = await Promise.all([
    base44.entities.NotaBiblica.filter({ user_email: user.email }, '-created_date', 5).catch(() => []),
    base44.asServiceRole.entities.Sermon.list('-created_date', 5).catch(() => []),
    base44.asServiceRole.entities.Devocional.filter({ published: true }, '-created_date', 3).catch(() => []),
    base44.entities.RetoProgreso.filter({ user_email: user.email, status: 'activo' }, '-created_date', 3).catch(() => []),
    base44.entities.PeticionOracion.filter({ user_email: user.email }, '-created_date', 3).catch(() => []),
    base44.entities.AiInsight.filter({ user_email: user.email, seen: false }, '-created_date', 10).catch(() => []),
  ]);

  // If user already has 5+ unseen insights, just return them
  if (existingInsights.length >= 5) {
    return Response.json({ insights: existingInsights, cached: true });
  }

  // Build semantic context
  const userContext = {
    name: user.full_name || 'Hermano/a',
    recent_notes: notes.map(n => `${n.verse || ''}: ${n.text}`).join('\n'),
    recent_sermons: sermons.map(s => `"${s.title}" por ${s.preacher || 'pastor'} — ${s.bible_reference || ''}`).join('\n'),
    recent_devocionales: devocionales.map(d => `"${d.title}" — ${d.versiculo || ''}`).join('\n'),
    active_challenges: retos.map(r => `${r.reto_title} (racha: ${r.streak} días)`).join('\n'),
    prayer_requests: peticiones.map(p => p.title || p.peticion || '').join(', '),
    trigger: context_type || 'home_visit',
    trigger_data: context_data || '',
  };

  const prompt = `Eres el consejero espiritual IA de Nación de Fe Michigan. Genera exactamente 3 insights personalizados para ${userContext.name}.

CONTEXTO DEL USUARIO:
- Actividad que disparó esta generación: ${userContext.trigger} ${userContext.trigger_data ? '(' + userContext.trigger_data + ')' : ''}
- Notas bíblicas recientes: ${userContext.recent_notes || 'Ninguna'}
- Sermones recientes en la iglesia: ${userContext.recent_sermons || 'Ninguno disponible'}
- Devocionales recientes: ${userContext.recent_devocionales || 'Ninguno'}
- Retos espirituales activos: ${userContext.active_challenges || 'Ninguno'}
- Peticiones de oración: ${userContext.prayer_requests || 'Ninguna'}

REGLAS DE COLOR (cada insight DEBE tener un color diferente):
- "gold": Versículos bíblicos directos y promesas — úsalo para citas de la Biblia
- "blue": Reflexiones pastorales y sabiduría — para citas de líderes o reflexiones
- "green": Crecimiento práctico — desafíos, pasos de acción
- "purple": Adoración y oración profunda — temas devocionales
- "rose": Amor, comunidad y relaciones — conexión con otros
- "amber": Recordatorios importantes — próximos eventos, tareas espirituales

TIPOS DISPONIBLES: bible_verse, quote, past_note, sermon, devotional, challenge

Genera 3 insights variados que estén SEMÁNTICAMENTE conectados a la actividad del usuario. Si el usuario tiene notas bíblicas, sugiere versículos relacionados. Si hay sermones recientes, sugiere profundizar. Si hay retos activos, anima a continuar.

Cada insight debe tener: type, color_code, title (corto), content (1-2 oraciones), reference (si aplica), context_trigger, link_to (ruta interna como /biblia, /devocionales, /rutas, /oracion, /blog-predicaciones, /retos, /notas).`;

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: "object",
      properties: {
        insights: {
          type: "array",
          items: {
            type: "object",
            properties: {
              type: { type: "string" },
              color_code: { type: "string" },
              title: { type: "string" },
              content: { type: "string" },
              reference: { type: "string" },
              context_trigger: { type: "string" },
              link_to: { type: "string" },
              relevance_score: { type: "number" },
            }
          }
        }
      }
    }
  });

  // Whitelist of valid internal routes — the LLM sometimes hallucinates
  // junk like "/biblia},{" so we sanitize to a known-safe route or "".
  const VALID_LINKS = ['/biblia', '/devocionales', '/rutas', '/oracion', '/blog-predicaciones', '/retos', '/notas'];
  const cleanLink = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    const match = VALID_LINKS.find(v => raw.startsWith(v));
    return match || '';
  };

  // Store insights in the database
  const created = [];
  for (const insight of (result.insights || [])) {
    const record = await base44.asServiceRole.entities.AiInsight.create({
      user_email: user.email,
      type: insight.type || 'bible_verse',
      color_code: insight.color_code || 'gold',
      title: insight.title,
      content: insight.content,
      reference: insight.reference || '',
      context_trigger: insight.context_trigger || context_type || 'home',
      link_to: cleanLink(insight.link_to),
      relevance_score: insight.relevance_score || 50,
      seen: false,
      saved: false,
    });
    created.push(record);
  }

  return Response.json({ insights: created, cached: false });
  } catch (error) {
    console.error('generateContextualInsights error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});