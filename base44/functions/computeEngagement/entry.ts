import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !["admin", "pastor", "lider", "pastoral_care"].includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const targetEmail = body.email;

    // If a specific email is provided, compute for that person only
    if (targetEmail) {
      const score = await computeForPerson(base44, targetEmail);
      return Response.json(score);
    }

    // Otherwise compute summary stats for dashboard
    const [users, donations, attendance, mentorships, prayers, voluntarios, casaMembers, alerts] = await Promise.all([
      base44.asServiceRole.entities.User.list('-created_date', 1000),
      base44.asServiceRole.entities.Donacion.list("-date", 500),
      base44.asServiceRole.entities.Asistencia.list("-created_date", 1000),
      base44.asServiceRole.entities.MentoriaSolicitud.list("-created_date", 200),
      base44.asServiceRole.entities.PeticionOracion.list("-created_date", 500),
      base44.asServiceRole.entities.TurnoVoluntario.list("-created_date", 500),
      base44.asServiceRole.entities.CasaMiembro.list("-created_date", 500),
      base44.asServiceRole.entities.PastoralAlert.filter({ status: "pendiente" }, "-created_date", 100),
    ]);

    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now - 90 * 24 * 60 * 60 * 1000);

    const memberScores = users.map(u => {
      const email = u.email;
      const userDonations = donations.filter(d => d.user_email === email);
      const userAttendance = attendance.filter(a => a.user_email === email);
      const userMentorship = mentorships.filter(m => m.user_email === email || m.mentor_email === email);
      const userPrayers = prayers.filter(p => p.created_by === email);
      const userVolunteer = voluntarios.filter(v => v.voluntario_email === email);
      const userCasa = casaMembers.filter(c => c.email === email);

      // Recent activity (last 30 days)
      const recentAttendance = userAttendance.filter(a => a.created_date && new Date(a.created_date) > thirtyDaysAgo).length;
      const recentDonations = userDonations.filter(d => d.date && new Date(d.date) > thirtyDaysAgo).length;
      const recentPrayers = userPrayers.filter(p => p.created_date && new Date(p.created_date) > thirtyDaysAgo).length;

      // Engagement score (0-100)
      let score = 0;
      score += Math.min(recentAttendance * 10, 25);     // Max 25 for attendance
      score += Math.min(recentDonations * 8, 20);        // Max 20 for giving
      score += Math.min(userMentorship.length * 10, 15); // Max 15 for mentorship
      score += Math.min(userVolunteer.length * 5, 15);   // Max 15 for volunteering
      score += Math.min(recentPrayers * 3, 10);          // Max 10 for prayer
      score += Math.min(userCasa.length * 10, 15);       // Max 15 for casa de vida
      score = Math.min(score, 100);

      // Last activity date
      const allDates = [
        ...userAttendance.map(a => a.created_date),
        ...userDonations.map(d => d.date),
        ...userPrayers.map(p => p.created_date),
        ...userVolunteer.map(v => v.created_date),
      ].filter(Boolean).map(d => new Date(d)).sort((a, b) => b - a);
      const lastActivity = allDates[0] || null;

      // Engagement level
      let level = "dormido";
      if (score >= 70) level = "muy_activo";
      else if (score >= 40) level = "activo";
      else if (score >= 15) level = "moderado";
      else if (score > 0) level = "bajo";

      // Inactive flag
      const isInactive = !lastActivity || new Date(lastActivity) < ninetyDaysAgo;
      const isNew = u.created_date && new Date(u.created_date) > thirtyDaysAgo;

      return {
        email, full_name: u.full_name, role: u.role, avatar_url: u.avatar_url,
        score, level, lastActivity: lastActivity?.toISOString() || null,
        isInactive, isNew,
        stats: {
          attendance: userAttendance.length,
          recentAttendance,
          donations: userDonations.length,
          totalGiven: userDonations.reduce((s, d) => s + (d.amount || 0), 0),
          mentorships: userMentorship.length,
          volunteering: userVolunteer.length,
          prayers: userPrayers.length,
          casas: userCasa.length,
        }
      };
    });

    // Summary stats
    const distribution = { muy_activo: 0, activo: 0, moderado: 0, bajo: 0, dormido: 0 };
    memberScores.forEach(m => distribution[m.level]++);
    const avgScore = memberScores.length ? Math.round(memberScores.reduce((s, m) => s + m.score, 0) / memberScores.length) : 0;
    const newMembers = memberScores.filter(m => m.isNew).length;
    const inactiveMembers = memberScores.filter(m => m.isInactive).length;

    return Response.json({
      members: memberScores.sort((a, b) => b.score - a.score),
      summary: { total: users.length, avgScore, distribution, newMembers, inactiveMembers, pendingAlerts: alerts.length },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function computeForPerson(base44, email) {
  const [donations, attendance, mentorships, prayers, voluntarios, casaMembers, sessions, pastoral, alerts, registros] = await Promise.all([
    base44.asServiceRole.entities.Donacion.filter({ user_email: email }, "-date", 50),
    base44.asServiceRole.entities.Asistencia.filter({ user_email: email }, "-created_date", 50),
    base44.asServiceRole.entities.MentoriaSolicitud.filter({ user_email: email }, "-created_date", 20),
    base44.asServiceRole.entities.PeticionOracion.filter({ created_by: email }, "-created_date", 20),
    base44.asServiceRole.entities.TurnoVoluntario.filter({ voluntario_email: email }, "-created_date", 20),
    base44.asServiceRole.entities.CasaMiembro.filter({ email: email }, "-created_date", 10),
    Promise.all([
      base44.asServiceRole.entities.MentoriaSesion.filter({ mentor_email: email }, "-date", 50),
      base44.asServiceRole.entities.MentoriaSesion.filter({ mentee_email: email }, "-date", 50),
    ]).then(([asMentor, asMentee]) => [...asMentor, ...asMentee]),
    base44.asServiceRole.entities.ConversacionPastoral.filter({ user_email: email }, "-last_updated", 10),
    base44.asServiceRole.entities.PastoralAlert.filter({ user_email: email }, "-created_date", 20),
    base44.asServiceRole.entities.RegistroEvento.filter({ email: email }, "-created_date", 20),
  ]);

  // Filter sessions that belong to this person's mentorships
  const mentorshipIds = mentorships.map(m => m.id);
  const mySessions = sessions.filter(s => mentorshipIds.includes(s.solicitud_id));

  return {
    donations, attendance, mentorships, prayers, voluntarios, casaMembers,
    sessions: mySessions, pastoral, alerts, registros,
  };
}