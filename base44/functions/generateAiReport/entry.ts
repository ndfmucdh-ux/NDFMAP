import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!['admin', 'master_admin', 'super_admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Leadership access required' }, { status: 403 });
    }

    const { prompt = '', type = 'global', scopeId } = await req.json().catch(() => ({}));
    if (!String(prompt).trim()) {
      return Response.json({ error: 'Prompt required' }, { status: 400 });
    }

    // Gather relevant data based on type
    let contextData = {};
    const allUsers = await base44.asServiceRole.entities.User.list('-created_date', 5000);

    if (type === 'casa_vida' && scopeId) {
      const casa = (await base44.asServiceRole.entities.CasaDeVida.filter({ id: scopeId }))[0];
      const miembros = await base44.asServiceRole.entities.CasaMiembro.filter({ casa_id: scopeId });
      const asistencias = await base44.asServiceRole.entities.CasaAsistencia.filter({ casa_id: scopeId });
      const reportes = await base44.asServiceRole.entities.ReporteCasaVida.filter({ casa_id: scopeId });
      const finanzas = await base44.asServiceRole.entities.CasaFinanciero.filter({ casa_id: scopeId });
      contextData = { casa, miembros, asistencias: asistencias.length, reportes: reportes.slice(0, 10), finanzas: finanzas.slice(0, 20) };
    } else if (type === 'global') {
      const casas = await base44.asServiceRole.entities.CasaDeVida.list('-created_date', 1000);
      const asistencia = await base44.asServiceRole.entities.Asistencia.list('-created_date', 5000);
      const peticiones = await base44.asServiceRole.entities.PeticionOracion.list('-created_date', 1000);
      const voluntarios = await base44.asServiceRole.entities.TurnoVoluntario.list('-created_date', 1000);
      contextData = { totalUsers: allUsers.length, totalCasas: casas.length, totalAsistencias: asistencia.length, totalPeticiones: peticiones.length, totalVoluntarios: voluntarios.length, casas: casas.map(c => ({ name: c.name, leader: c.leader, members: c.members_count })) };
    } else if (type === 'usuario' && scopeId) {
      const targetUser = allUsers.find(u => u.email === scopeId);
      const badges = await base44.asServiceRole.entities.UserBadge.filter({ user_email: scopeId });
      const progreso = await base44.asServiceRole.entities.RutaProgreso.filter({ user_email: scopeId });
      contextData = { user: targetUser, badges: badges.length, rutasProgreso: progreso };
    } else {
      const casas = await base44.asServiceRole.entities.CasaDeVida.list('-created_date', 1000);
      const eventos = await base44.asServiceRole.entities.Evento.list('-date', 20);
      contextData = { totalUsers: allUsers.length, casas: casas.length, eventosRecientes: eventos.slice(0, 5).map(e => e.title) };
    }

    const aiResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres el asistente de reportes de la iglesia Nación de Fe Michigan (NDFM). Genera un reporte profesional y detallado.

Solicitud del usuario: "${String(prompt).slice(0, 1000)}"
Tipo de reporte: ${type}
Datos del contexto: ${JSON.stringify(contextData)}
Generado por: ${user.full_name} (${user.email})
Fecha: ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}

Genera un reporte completo con:
1. title: Título del reporte
2. summary: Resumen ejecutivo (2-3 párrafos)
3. content_html: Contenido HTML completo del reporte con secciones, tablas, métricas, gráficos descriptivos, conclusiones y recomendaciones. Usa formato HTML rico con headers, tables, lists, bold, etc.
4. metrics: Objeto JSON con métricas clave numéricas extraídas de los datos
5. period: Período que cubre el reporte`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          summary: { type: "string" },
          content_html: { type: "string" },
          metrics: { type: "object" },
          period: { type: "string" }
        }
      },
      model: "claude_sonnet_4_6"
    });

    // Generate cover image
    let coverUrl = "";
    try {
      const img = await base44.asServiceRole.integrations.Core.GenerateImage({
        prompt: `Professional church ministry report cover. Dark elegant background with gold accents. Title: "${aiResult.title}". Church community, clean corporate design, warm spiritual aesthetic.`
      });
      coverUrl = img.url;
    } catch (imageError) {
      console.error('Cover image generation failed:', imageError.message);
    }

    // Save report entity
    const report = await base44.asServiceRole.entities.ReporteGenerado.create({
      title: aiResult.title,
      description: String(prompt).slice(0, 1000),
      type,
      scope_id: scopeId || null,
      scope_name: contextData.casa?.name || contextData.user?.full_name || "Global",
      content_html: aiResult.content_html,
      summary: aiResult.summary,
      metrics: aiResult.metrics,
      cover_image_url: coverUrl,
      generated_by_email: user.email,
      generated_by_name: user.full_name,
      period: aiResult.period
    });

    return Response.json({ report });
  } catch (error) {
    console.error('generateAiReport error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});