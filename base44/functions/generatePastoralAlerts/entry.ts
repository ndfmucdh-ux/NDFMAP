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

    const [users, attendance, donations, existingAlerts] = await Promise.all([
      base44.asServiceRole.entities.User.list('-created_date', 5000),
      base44.asServiceRole.entities.Asistencia.list("-created_date", 2000),
      base44.asServiceRole.entities.Donacion.list("-date", 1000),
      base44.asServiceRole.entities.PastoralAlert.filter({ status: "pendiente" }, "-created_date", 500),
    ]);

    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now - 90 * 24 * 60 * 60 * 1000);

    const existingEmails = new Set(existingAlerts.map(a => `${a.user_email}:${a.type}`));
    const newAlerts = [];

    // Build indexed lookups to avoid O(N×M) nested loops
    const attendanceByEmail = {};
    for (const a of attendance) {
      if (!a.user_email) continue;
      if (!attendanceByEmail[a.user_email]) attendanceByEmail[a.user_email] = [];
      attendanceByEmail[a.user_email].push(a);
    }
    const donationsByEmail = {};
    for (const d of donations) {
      if (!d.user_email) continue;
      if (!donationsByEmail[d.user_email]) donationsByEmail[d.user_email] = [];
      donationsByEmail[d.user_email].push(d);
    }

    for (const u of users) {
      const email = u.email;
      if (!email) continue;

      // Check for inactivity (no attendance in 90 days)
      const userAttendance = attendanceByEmail[email] || [];
      const recentAttendance = userAttendance.filter(a => a.created_date && new Date(a.created_date) > ninetyDaysAgo);

      if (userAttendance.length > 0 && recentAttendance.length === 0 && !existingEmails.has(`${email}:inactividad`)) {
        const lastDate = userAttendance.sort((a, b) => new Date(b.created_date) - new Date(a.created_date))[0]?.created_date;
        newAlerts.push({
          user_email: email,
          user_name: u.full_name || email,
          type: "inactividad",
          severity: "warning",
          message: `No ha asistido en más de 90 días. Última asistencia: ${lastDate ? new Date(lastDate).toLocaleDateString('es') : 'desconocida'}`,
        });
      }

      // New believer follow-up (registered in last 30 days)
      if (u.created_date && new Date(u.created_date) > thirtyDaysAgo && !existingEmails.has(`${email}:bienvenida`)) {
        newAlerts.push({
          user_email: email,
          user_name: u.full_name || email,
          type: "bienvenida",
          severity: "info",
          message: `Nuevo miembro registrado. Considere dar seguimiento de bienvenida.`,
        });
      }

      // Significant giving drop (had donations before but none in 60 days)
      const userDonations = donationsByEmail[email] || [];
      const oldDonations = userDonations.filter(d => d.date && new Date(d.date) < sixtyDaysAgo);
      const recentDonations = userDonations.filter(d => d.date && new Date(d.date) > sixtyDaysAgo);

      if (oldDonations.length >= 3 && recentDonations.length === 0 && !existingEmails.has(`${email}:seguimiento`)) {
        newAlerts.push({
          user_email: email,
          user_name: u.full_name || email,
          type: "seguimiento",
          severity: "info",
          message: `Sembrador regular que no ha dado en más de 60 días (${oldDonations.length} semillas previas). Posible necesidad de seguimiento pastoral.`,
        });
      }
    }

    // Bulk create alerts
    if (newAlerts.length > 0) {
      await base44.asServiceRole.entities.PastoralAlert.bulkCreate(newAlerts);
    }

    return Response.json({ created: newAlerts.length, total_pending: existingAlerts.length + newAlerts.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});