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
      const user = await base44.auth.me();
      if (!['admin', 'master_admin', 'super_admin'].includes(user?.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const results = { events: 0, devotionals: 0, plans: 0 };

    // 1. Upcoming event reminders (events in next 2 days)
    const eventos = await base44.asServiceRole.entities.Evento.list("-date", 50);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    const dayAfterStr = dayAfter.toISOString().split('T')[0];

    const upcomingEvents = eventos.filter(e => e.date === tomorrowStr || e.date === dayAfterStr);

    for (const evento of upcomingEvents) {
      // Check if notification already sent today for this event
      const existing = await base44.asServiceRole.entities.Notificacion.filter({
        title: `📅 Recordatorio: ${evento.title}`,
      });
      const alreadySent = existing.some(n => n.date === todayStr);
      if (!alreadySent) {
        const daysText = evento.date === tomorrowStr ? 'mañana' : 'en 2 días';
        await base44.asServiceRole.entities.Notificacion.create({
          title: `📅 Recordatorio: ${evento.title}`,
          message: `No olvides: "${evento.title}" es ${daysText}${evento.time ? ` a las ${evento.time}` : ''}.${evento.location ? ` Lugar: ${evento.location}` : ''}`,
          type: 'evento',
          date: todayStr,
          read: false,
        });
        results.events++;
      }
    }

    // 2. Daily devotional notification
    const devocionales = await base44.asServiceRole.entities.Devocional.filter({ published: true });
    const todaysDevocional = devocionales.find(d => d.fecha && todayStr.includes(d.fecha)) || devocionales[0];
    if (todaysDevocional) {
      const devExisting = await base44.asServiceRole.entities.Notificacion.filter({
        title: `✝️ Devocional del Día`,
      });
      const devAlreadySent = devExisting.some(n => n.date === todayStr);
      if (!devAlreadySent) {
        await base44.asServiceRole.entities.Notificacion.create({
          title: `✝️ Devocional del Día`,
          message: `"${todaysDevocional.title}" — ${todaysDevocional.versiculo || 'Lee la reflexión de hoy y crece en tu fe.'}`,
          type: 'mensaje',
          date: todayStr,
          read: false,
        });
        results.devotionals++;
      }
    }

    // 3. Reading plan reminders (for active plans)
    const progresosActivos = await base44.asServiceRole.entities.PlanLecturaProgreso.filter({ completed: false });
    const uniqueEmails = [...new Set(progresosActivos.map(p => p.user_email))];
    
    for (const email of uniqueEmails.slice(0, 50)) {
      const userPlans = progresosActivos.filter(p => p.user_email === email);
      for (const prog of userPlans) {
        // Only send if not completed a day in last 2 days
        const recentDays = (prog.completed_days || []).slice(-1);
        const lastDay = recentDays[0];
        if (lastDay && prog.current_day > lastDay) {
          const planExisting = await base44.asServiceRole.entities.Notificacion.filter({
            title: `📖 Plan: ${prog.plan_title}`,
            user_email: email,
          });
          const planAlreadySent = planExisting.some(n => n.date === todayStr);
          if (!planAlreadySent) {
            await base44.asServiceRole.entities.Notificacion.create({
              title: `📖 Plan: ${prog.plan_title}`,
              message: `¡No pierdas tu racha! Continúa con el Día ${prog.current_day} de "${prog.plan_title}".`,
              type: 'sistema',
              date: todayStr,
              read: false,
              user_email: email,
            });
            results.plans++;
          }
        }
      }
    }

    return Response.json({
      success: true,
      message: `Notificaciones inteligentes enviadas: ${results.events} eventos, ${results.devotionals} devocionales, ${results.plans} planes de lectura.`,
      results,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});