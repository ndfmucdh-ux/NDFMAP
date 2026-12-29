import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const BREEZE_API_KEY = Deno.env.get("BREEZE_API_KEY");
const RAW_SUBDOMAIN = Deno.env.get("BREEZE_SUBDOMAIN") || "";
const BREEZE_SUBDOMAIN = RAW_SUBDOMAIN.replace(/^https?:\/\//, '').replace(/\.breezechms\.com.*$/, '').replace(/\/$/, '');

function detroitDateString(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Detroit' }).format(d);
}

async function syncAttendanceToBreeze(userEmail, userName, eventTitle) {
  if (!BREEZE_API_KEY || !BREEZE_SUBDOMAIN) return;
  try {
    const base = `https://${BREEZE_SUBDOMAIN}.breezechms.com/api`;
    const searchUrl = `${base}/people?details=0&limit=5&filter_json=${encodeURIComponent(JSON.stringify({ name: userName }))}`;
    const searchRes = await fetch(searchUrl, { headers: { 'Content-Type': 'application/json', 'Api-Key': BREEZE_API_KEY }, signal: AbortSignal.timeout(8000) });
    if (!searchRes.ok) return;
    const people = await searchRes.json();
    if (!people || people.length === 0) return;
    const personId = people[0].id;

    const today = detroitDateString(0);
    const evUrl = `${base}/events?start=${today}&end=${today}`;
    const evRes = await fetch(evUrl, { headers: { 'Content-Type': 'application/json', 'Api-Key': BREEZE_API_KEY }, signal: AbortSignal.timeout(8000) });
    if (!evRes.ok) return;
    const events = await evRes.json();
    const match = Array.isArray(events) && events.find(e => e.name && eventTitle && e.name.toLowerCase().includes(eventTitle.toLowerCase().slice(0, 10)));
    if (!match) return;

    const attUrl = `${base}/events/attendance/add?person_id=${personId}&instance_id=${match.id}&direction=in`;
    await fetch(attUrl, { headers: { 'Content-Type': 'application/json', 'Api-Key': BREEZE_API_KEY }, signal: AbortSignal.timeout(8000) });
    console.log(`[BreezeSync] Attendance synced for ${userName} → event ${match.name}`);
  } catch (e) {
    console.error(`[BreezeSync] Attendance sync error: ${e.message}`);
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { event_id, event_title } = body;
    const today = detroitDateString(0);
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
    const yesterdayStr = detroitDateString(-1);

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

    // Await Breeze sync so Deno edge isolate doesn't terminate before request finishes
    await syncAttendanceToBreeze(user.email, user.full_name || user.email, event_title || `Evento ${event_id}`);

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