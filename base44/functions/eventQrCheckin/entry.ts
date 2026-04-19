import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { event_id, event_title } = await req.json();
    const today = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString("es-US", {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Detroit'
    });

    // Check if already checked in for this event today
    const existing = await base44.entities.Asistencia.filter({
      user_email: user.email,
      event_name: event_title || `Evento ${event_id}`,
      date: today
    });

    if (existing.length > 0) {
      return Response.json({
        success: false,
        already_checked_in: true,
        message: "Ya registraste tu asistencia para este evento hoy."
      });
    }

    // Create attendance record
    const record = await base44.entities.Asistencia.create({
      user_email: user.email,
      user_name: user.full_name || user.email,
      event_name: event_title || `Evento ${event_id}`,
      date: today,
      status: "presente"
    });

    // Award Puntos de Fe
    const currentPoints = user.points || 0;
    const currentStreak = user.checkin_streak || 0;
    const lastCheckin = user.last_checkin_date || "";

    // Calculate streak
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = 1;
    if (lastCheckin === yesterdayStr || lastCheckin === today) {
      newStreak = currentStreak + (lastCheckin === today ? 0 : 1);
    }

    // Points: 25 base + 5 per streak week
    const bonusPoints = Math.floor(newStreak / 7) * 5;
    const pointsEarned = 25 + bonusPoints;

    await base44.auth.updateMe({
      points: currentPoints + pointsEarned,
      checkin_streak: newStreak,
      last_checkin_date: today
    });

    return Response.json({
      success: true,
      record,
      points_earned: pointsEarned,
      new_total: currentPoints + pointsEarned,
      streak: newStreak,
      time: timeStr,
      message: `¡Check-in exitoso! +${pointsEarned} Puntos de Fe`
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});