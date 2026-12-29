import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const LEADER_ROLES = new Set(['master_admin', 'super_admin', 'admin', 'pastor', 'lider']);
const SUPER_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
  .split(",")
  .map(e => e.trim().toLowerCase())
  .filter(Boolean);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const isLeader = LEADER_ROLES.has(user.role) || SUPER_EMAILS.includes((user.email || '').toLowerCase());
    if (!isLeader) {
      return Response.json({ error: 'Forbidden: Pastoral or leader access required' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const discipleEmail = String(body?.discipleEmail || '').trim().toLowerCase();
    if (!discipleEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(discipleEmail)) {
      return Response.json({ error: 'Valid discipleEmail is required' }, { status: 400 });
    }

    const [peticiones, notas, progreso, badges, asistencia] = await Promise.all([
      base44.asServiceRole.entities.PeticionOracion.filter({ created_by: discipleEmail }),
      base44.asServiceRole.entities.NotaBiblica.filter({ created_by: discipleEmail }),
      base44.asServiceRole.entities.RutaProgreso.filter({ user_email: discipleEmail }),
      base44.asServiceRole.entities.UserBadge.filter({ user_email: discipleEmail }),
      base44.asServiceRole.entities.Asistencia.filter({ user_email: discipleEmail }),
    ]);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un consejero pastoral experto de la iglesia NDFM. Analiza los datos de este discípulo y genera un plan de mentoría personalizado.

DATOS DEL DISCÍPULO (${discipleEmail}):
- Peticiones de oración: ${peticiones.length} (temas: ${peticiones.slice(0, 5).map(p => p.categoria).join(', ')})
- Textos de peticiones recientes: ${peticiones.slice(0, 3).map(p => p.texto?.substring(0, 100)).join(' | ')}
- Notas de Sagradas Escrituras: ${notas.length}
- Rutas completadas: ${progreso.filter(p => p.current_level !== 'Semilla').length}
- Badges ganados: ${badges.length}
- Asistencias: ${asistencia.length}

Genera:
1. areas_cuidado: Array de 3-5 áreas de cuidado pastoral identificadas
2. temas_seguimiento: Array de 3-5 temas específicos para sesiones de seguimiento
3. plan_mentoria: Plan detallado de mentoría de 4 semanas con objetivos semanales
4. fortalezas: Fortalezas identificadas del discípulo
5. recomendaciones: Recomendaciones específicas para el líder

IMPORTANTE: Usa siempre "Padre" en vez de "Dios" y "Sagradas Escrituras" en vez de "Biblia". Sé compasivo y específico.`,
      response_json_schema: {
        type: "object",
        properties: {
          areas_cuidado: { type: "array", items: { type: "string" } },
          temas_seguimiento: { type: "array", items: { type: "string" } },
          plan_mentoria: { type: "string" },
          fortalezas: { type: "array", items: { type: "string" } },
          recomendaciones: { type: "array", items: { type: "string" } },
        },
      },
      model: "claude_sonnet_4_6",
    });

    return Response.json({ analysis: result, discipleEmail });
  } catch (error) {
    console.error('aiMentorAnalysis error:', error?.message || error);
    return Response.json({ error: error?.message || 'Mentor analysis failed' }, { status: 500 });
  }
});
