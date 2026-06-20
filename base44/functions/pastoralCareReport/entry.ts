import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'pastor', 'lider', 'pastoral_care'].includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch all key data
    const [users, asistencias, peticiones, testimonios] = await Promise.all([
      base44.asServiceRole.entities.User.list('-created_date', 1000),
      base44.asServiceRole.entities.Asistencia.list('-created_date', 1000),
      base44.asServiceRole.entities.PeticionOracion.list('-created_date', 500),
      base44.asServiceRole.entities.Testimonio.list('-created_date', 500),
    ]);

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Build activity map per user
    const memberActivity = {};
    users.forEach(u => {
      memberActivity[u.email] = {
        name: u.full_name || u.email,
        email: u.email,
        role: u.role || 'user',
        lastAttendance: null,
        attendanceCount30d: 0,
        prayerRequests30d: 0,
        urgentPrayers: 0,
        testimonios30d: 0,
        totalActivity30d: 0,
        flags: [],
      };
    });

    // Process attendance
    asistencias.forEach(a => {
      const email = a.user_email;
      if (!memberActivity[email]) return;
      const d = new Date(a.created_date);
      if (!memberActivity[email].lastAttendance || d > memberActivity[email].lastAttendance) {
        memberActivity[email].lastAttendance = d;
      }
      if (d >= thirtyDaysAgo) memberActivity[email].attendanceCount30d++;
    });

    // Process prayer requests
    peticiones.forEach(p => {
      const email = p.created_by;
      if (!memberActivity[email]) return;
      const d = new Date(p.created_date);
      if (d >= thirtyDaysAgo) {
        memberActivity[email].prayerRequests30d++;
        if (p.categoria === 'Emergencia' || p.privacy === 'privada') {
          memberActivity[email].urgentPrayers++;
        }
      }
    });

    // Process testimonies
    testimonios.forEach(t => {
      const email = t.created_by;
      if (!memberActivity[email]) return;
      const d = new Date(t.created_date);
      if (d >= thirtyDaysAgo) memberActivity[email].testimonios30d++;
    });

    // Calculate total activity and flags
    const priorityMembers = [];
    Object.values(memberActivity).forEach(m => {
      m.totalActivity30d = m.attendanceCount30d + m.prayerRequests30d + m.testimonios30d;

      // Flag: No activity in 30 days
      if (m.totalActivity30d === 0 && m.lastAttendance && m.lastAttendance < thirtyDaysAgo) {
        m.flags.push('sin_actividad_30d');
      }

      // Flag: No activity in 60 days (high priority)
      if (m.lastAttendance && m.lastAttendance < sixtyDaysAgo) {
        m.flags.push('sin_actividad_60d');
      }

      // Flag: Multiple urgent prayer requests
      if (m.urgentPrayers >= 2) {
        m.flags.push('peticiones_urgentes_recurrentes');
      }

      // Flag: High prayer request frequency (3+ in 30 days)
      if (m.prayerRequests30d >= 3) {
        m.flags.push('peticiones_frecuentes');
      }

      // Flag: Was active but stopped
      if (m.attendanceCount30d === 0 && m.lastAttendance && m.lastAttendance >= sixtyDaysAgo && m.lastAttendance < thirtyDaysAgo) {
        m.flags.push('declinando_asistencia');
      }

      if (m.flags.length > 0) {
        priorityMembers.push({
          name: m.name,
          email: m.email,
          role: m.role,
          flags: m.flags,
          priority: m.flags.includes('sin_actividad_60d') ? 'alta' :
                    m.flags.includes('peticiones_urgentes_recurrentes') ? 'alta' :
                    m.flags.includes('peticiones_frecuentes') ? 'media' : 'media',
          lastAttendance: m.lastAttendance ? m.lastAttendance.toISOString().slice(0, 10) : null,
          attendanceCount30d: m.attendanceCount30d,
          prayerRequests30d: m.prayerRequests30d,
          totalActivity30d: m.totalActivity30d,
        });
      }
    });

    // Sort: high priority first, then by least activity
    priorityMembers.sort((a, b) => {
      if (a.priority === 'alta' && b.priority !== 'alta') return -1;
      if (b.priority === 'alta' && a.priority !== 'alta') return 1;
      return a.totalActivity30d - b.totalActivity30d;
    });

    // Generate AI summary using InvokeLLM
    let aiSummary = '';
    if (priorityMembers.length > 0) {
      const top10 = priorityMembers.slice(0, 10);
      const prompt = `Eres un asistente pastoral para una iglesia cristiana. Analiza estos datos de actividad de miembros y genera un resumen ejecutivo en español con recomendaciones pastorales específicas. Sé compasivo y práctico.

Miembros que necesitan seguimiento prioritario:
${top10.map(m => `- ${m.name}: ${m.flags.join(', ')}. Última asistencia: ${m.lastAttendance || 'nunca'}. Peticiones oración: ${m.prayerRequests30d}`).join('\n')}

Total de miembros activos (últimos 30 días): ${Object.values(memberActivity).filter(m => m.totalActivity30d > 0).length} de ${users.length}

Genera:
1. Resumen general de la salud congregacional
2. Top 5 miembros para seguimiento urgente con razón y acción sugerida
3. Patrones detectados
4. Recomendaciones pastorales`;

      try {
        aiSummary = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
      } catch(e) {
        aiSummary = 'No se pudo generar el resumen con IA.';
      }
    }

    return Response.json({
      totalMembers: users.length,
      activeMembers30d: Object.values(memberActivity).filter(m => m.totalActivity30d > 0).length,
      priorityMembers: priorityMembers.slice(0, 30),
      aiSummary,
      generatedAt: now.toISOString(),
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});