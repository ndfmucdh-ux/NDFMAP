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

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
    const monthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString().split('T')[0];
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0).toISOString().split('T')[0];
    const monthName = new Date(now.getFullYear(), now.getMonth() - 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

    // Fetch data
    const [allAttendance, allRegistrations, allEvents] = await Promise.all([
      base44.asServiceRole.entities.Asistencia.list("-date", 1000),
      base44.asServiceRole.entities.RegistroEvento.list("-created_date", 500),
      base44.asServiceRole.entities.Evento.list("-date", 100),
    ]);

    // Filter by months
    const thisMonthAtt = allAttendance.filter(a => a.date >= monthStart && a.date <= monthEnd && a.status === 'presente');
    const prevMonthAtt = allAttendance.filter(a => a.date >= prevMonthStart && a.date <= prevMonthEnd && a.status === 'presente');
    const thisMonthReg = allRegistrations.filter(r => r.created_date >= monthStart + 'T00:00:00');
    const prevMonthReg = allRegistrations.filter(r => r.created_date >= prevMonthStart + 'T00:00:00' && r.created_date < monthStart + 'T00:00:00');

    // Weekly breakdown
    const weeklyData = {};
    for (const a of thisMonthAtt) {
      const weekNum = Math.ceil((new Date(a.date).getDate()) / 7);
      weeklyData[weekNum] = (weeklyData[weekNum] || 0) + 1;
    }

    // Category breakdown
    const categoryData = {};
    for (const a of thisMonthAtt) {
      const cat = a.category || 'otro';
      categoryData[cat] = (categoryData[cat] || 0) + 1;
    }

    // Unique attendees
    const uniqueAttendees = new Set(thisMonthAtt.map(a => a.user_email)).size;

    const attGrowth = prevMonthAtt.length > 0 ? Math.round(((thisMonthAtt.length - prevMonthAtt.length) / prevMonthAtt.length) * 100) : 0;
    const regGrowth = prevMonthReg.length > 0 ? Math.round(((thisMonthReg.length - prevMonthReg.length) / prevMonthReg.length) * 100) : 0;

    // Generate AI summary
    const aiResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Genera un reporte ejecutivo mensual de asistencia y registro de eventos para una iglesia.

Datos del mes: ${monthName}
- Asistencias totales: ${thisMonthAtt.length} (mes anterior: ${prevMonthAtt.length}, crecimiento: ${attGrowth}%)
- Asistentes únicos: ${uniqueAttendees}
- Registros a eventos: ${thisMonthReg.length} (mes anterior: ${prevMonthReg.length}, crecimiento: ${regGrowth}%)
- Desglose semanal: ${JSON.stringify(weeklyData)}
- Desglose por categoría: ${JSON.stringify(categoryData)}
- Eventos activos: ${allEvents.filter(e => e.date >= monthStart).length}

Genera un reporte conciso con métricas clave, tendencias, y recomendaciones pastorales.`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          summary: { type: "string" },
          highlights: { type: "array", items: { type: "string" } },
          recommendations: { type: "array", items: { type: "string" } }
        }
      }
    });

    // Save report
    const report = await base44.asServiceRole.entities.ReporteGenerado.create({
      title: aiResult.title || `Reporte Mensual — ${monthName}`,
      description: `Reporte automático de asistencia y eventos — ${monthName}`,
      type: "global",
      summary: aiResult.summary,
      content_html: `<h2>Métricas del Mes</h2>
        <ul>
          <li><strong>Asistencias:</strong> ${thisMonthAtt.length} (${attGrowth > 0 ? '+' : ''}${attGrowth}%)</li>
          <li><strong>Asistentes únicos:</strong> ${uniqueAttendees}</li>
          <li><strong>Registros a eventos:</strong> ${thisMonthReg.length} (${regGrowth > 0 ? '+' : ''}${regGrowth}%)</li>
        </ul>
        <h2>Puntos Destacados</h2>
        <ul>${(aiResult.highlights || []).map(h => `<li>${h}</li>`).join('')}</ul>
        <h2>Recomendaciones</h2>
        <ul>${(aiResult.recommendations || []).map(r => `<li>${r}</li>`).join('')}</ul>`,
      metrics: { attendance: thisMonthAtt.length, uniqueAttendees, registrations: thisMonthReg.length, attGrowth, regGrowth, weeklyData, categoryData },
      generated_by_email: "system@ndfm.app",
      generated_by_name: "Sistema NDFM",
      period: monthName,
    });

    // Notify admins
    const admins = (await base44.asServiceRole.entities.User.list('-created_date', 1000)).filter(u => ['admin', 'master_admin', 'super_admin', 'pastor'].includes(u.role));
    for (const admin of admins) {
      await base44.asServiceRole.entities.Notificacion.create({
        title: `📊 Reporte Mensual — ${monthName}`,
        message: aiResult.summary?.substring(0, 200) || 'Tu reporte mensual de asistencia está listo.',
        type: 'sistema',
        date: new Date().toISOString(),
        user_email: admin.email,
        read: false,
      });
    }

    return Response.json({ success: true, reportId: report.id, month: monthName });
  } catch (error) {
    console.error("monthlyAttendanceReport error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});