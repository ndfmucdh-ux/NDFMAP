import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Map shift areas to talent categories for matching
const AREA_TO_TALENTS = {
  "Ujieres": ["Logística"],
  "Media": ["Media", "A/V", "Artes Creativas", "Tecnología"],
  "Alabanza": ["Musical"],
  "SuperKids": ["Niños", "Enseñanza"],
  "Seguridad": ["Logística"],
  "Cafetería": ["Cocina", "Logística"],
  "A/V": ["A/V", "Tecnología"],
  "Producción": ["Media", "A/V", "Tecnología"],
  "Adoración": ["Musical"],
  "Intercesión": ["Intercesión"],
  "Jóvenes": ["Jóvenes", "Enseñanza"],
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !["admin", "pastor", "lider"].includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { shift_ids, notify } = body; // Optional: specific shifts to fill

    // Get available shifts and talent profiles
    const [allShifts, talents, recentShifts] = await Promise.all([
      base44.asServiceRole.entities.TurnoVoluntario.filter({ status: "disponible" }, "-date", 100),
      base44.asServiceRole.entities.TalentoUsuario.list("-created_date", 500),
      base44.asServiceRole.entities.TurnoVoluntario.filter({ status: "confirmado" }, "-date", 200),
    ]);

    // Filter to requested shifts if specified
    const shiftsToFill = shift_ids
      ? allShifts.filter(s => shift_ids.includes(s.id))
      : allShifts;

    if (shiftsToFill.length === 0) {
      return Response.json({ success: true, assigned: 0, message: "No hay turnos disponibles para asignar" });
    }

    // Build volunteer load map (how many shifts each person already has this month)
    const loadMap = {};
    recentShifts.forEach(s => {
      if (s.voluntario_email) {
        loadMap[s.voluntario_email] = (loadMap[s.voluntario_email] || 0) + 1;
      }
    });

    const assignments = [];

    for (const shift of shiftsToFill) {
      const area = shift.area;
      const matchingCategories = AREA_TO_TALENTS[area] || [];

      // Score each talent profile
      const candidates = talents.map(t => {
        let score = 0;

        // Category match (primary factor)
        if (matchingCategories.includes(t.talent_category)) score += 50;

        // Individual talent keyword match
        const talentWords = (t.talents || []).map(w => w.toLowerCase());
        const areaLower = area.toLowerCase();
        if (talentWords.some(w => w.includes(areaLower) || areaLower.includes(w))) score += 30;

        // Availability check
        const availLower = (t.availability || "").toLowerCase();
        if (availLower.includes("siempre") || availLower.includes("cualquier") || availLower.includes("disponible")) {
          score += 15;
        }

        // Prefer volunteers with lower current load (fairness)
        const currentLoad = loadMap[t.user_email] || 0;
        score -= currentLoad * 10;

        // Don't assign same person to same date twice
        const alreadyOnDate = recentShifts.some(s => s.voluntario_email === t.user_email && s.date === shift.date);
        if (alreadyOnDate) score -= 100;

        return { ...t, score };
      }).filter(c => c.score > 0).sort((a, b) => b.score - a.score);

      if (candidates.length > 0) {
        const best = candidates[0];
        // Assign the shift
        await base44.asServiceRole.entities.TurnoVoluntario.update(shift.id, {
          voluntario_email: best.user_email,
          status: "pendiente",
        });

        // Update load map
        loadMap[best.user_email] = (loadMap[best.user_email] || 0) + 1;

        assignments.push({
          shift_id: shift.id,
          area: shift.area,
          date: shift.date,
          time: shift.time,
          volunteer_email: best.user_email,
          volunteer_name: best.user_name,
          match_score: best.score,
          talent_category: best.talent_category,
        });
      }
    }

    // Send Telegram summary if assignments were made
    if (notify !== false && assignments.length > 0) {
      const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
      const chatId = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();

      if (botToken && chatId) {
        let msg = `🤖 <b>Auto-Asignación de Voluntarios</b>\n\n`;
        msg += `Se asignaron <b>${assignments.length}</b> turno(s) automáticamente:\n\n`;
        assignments.forEach(a => {
          msg += `• <b>${a.area}</b> (${a.date} ${a.time}) → ${a.volunteer_name} (score: ${a.match_score})\n`;
        });
        msg += `\n📊 Basado en talentos y disponibilidad del equipo`;

        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text: msg, parse_mode: 'HTML' }),
        }).catch(e => console.error("Telegram error:", e));
      }

      // Send individual email notifications
      for (const a of assignments) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: a.volunteer_email,
          subject: `🎯 Te hemos asignado un turno — ${a.area} | NDFM`,
          body: `Hola ${a.volunteer_name},\n\nBasado en tus talentos (${a.talent_category}), te hemos asignado un turno:\n\n📋 Área: ${a.area}\n📅 Fecha: ${a.date}\n⏰ Hora: ${a.time}\n\nPor favor confirma tu asistencia en la app.\n\nGracias por servir,\nLiderazgo NDFM`,
        }).catch(e => console.error("Email error for", a.volunteer_email, e));
      }
    }

    return Response.json({
      success: true,
      assigned: assignments.length,
      unassigned: shiftsToFill.length - assignments.length,
      assignments,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});