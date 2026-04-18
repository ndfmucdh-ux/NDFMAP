import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { goals, areas, user_name, user_email } = body;

    // Get all active mentors
    const mentors = await base44.asServiceRole.entities.MentorPerfil.filter({ active: true });
    
    // Get existing active solicitudes to check mentor load
    const activeSolicitudes = await base44.asServiceRole.entities.MentoriaSolicitud.filter({ status: 'activa' });
    
    // Calculate current mentee count per mentor
    const mentorLoad = {};
    activeSolicitudes.forEach(s => {
      if (s.mentor_email) mentorLoad[s.mentor_email] = (mentorLoad[s.mentor_email] || 0) + 1;
    });

    // Build mentor summaries for AI
    const mentorSummaries = mentors.map(m => ({
      email: m.user_email,
      name: m.full_name,
      specialties: m.specialties || '',
      categories: (m.categories || []).join(', '),
      bio: m.bio || '',
      max_mentees: m.max_mentees || 3,
      current_mentees: mentorLoad[m.user_email] || 0,
      available: (mentorLoad[m.user_email] || 0) < (m.max_mentees || 3),
    }));

    const availableMentors = mentorSummaries.filter(m => m.available);

    if (availableMentors.length === 0) {
      return Response.json({
        match: null,
        roadmap: null,
        message: 'No hay mentores disponibles en este momento.',
      });
    }

    // Ask AI to match and create roadmap
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un sistema de matching de mentoría espiritual para una iglesia cristiana llamada Nación de Fe Michigan.

SOLICITANTE:
- Nombre: ${user_name || user.full_name || 'Miembro'}
- Email: ${user_email || user.email}
- Áreas de interés: ${(areas || []).join(', ') || 'General'}
- Metas/necesidades: ${goals || 'Crecimiento espiritual general'}

MENTORES DISPONIBLES:
${availableMentors.map((m, i) => `${i + 1}. ${m.name} (${m.email})
   - Especialidades: ${m.specialties}
   - Categorías: ${m.categories}
   - Bio: ${m.bio}
   - Mentoreados actuales: ${m.current_mentees}/${m.max_mentees}`).join('\n')}

INSTRUCCIONES:
1. Selecciona el MEJOR mentor basándote en compatibilidad de áreas, especialidades, y carga actual.
2. Explica brevemente por qué es la mejor opción (2-3 oraciones).
3. Crea una HOJA DE RUTA personalizada de crecimiento de 7 hitos/milestones para este aprendiz.
4. Sugiere 3 versículos bíblicos relevantes para sus metas.

Responde en español.`,
      response_json_schema: {
        type: "object",
        properties: {
          matched_mentor_email: { type: "string", description: "Email del mentor seleccionado" },
          matched_mentor_name: { type: "string", description: "Nombre del mentor" },
          match_reason: { type: "string", description: "Explicación de por qué es la mejor opción" },
          compatibility_score: { type: "number", description: "Puntuación de compatibilidad 0-100" },
          roadmap: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                week: { type: "number" },
                type: { type: "string", enum: ["reunion", "lectura", "tarea", "servicio", "reflexion"] }
              }
            },
            description: "7 hitos de la hoja de ruta personalizada"
          },
          suggested_verses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                reference: { type: "string" },
                text: { type: "string" },
                relevance: { type: "string" }
              }
            },
            description: "3 versículos bíblicos relevantes"
          },
          suggested_area: { type: "string", description: "Área principal sugerida para la mentoría" }
        }
      }
    });

    return Response.json({
      match: result,
      mentors_considered: availableMentors.length,
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});