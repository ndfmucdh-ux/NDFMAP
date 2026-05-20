import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { weekStart } = await req.json();
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googledocs");

    // Fetch volunteer shifts for the specified week
    const turnos = await base44.asServiceRole.entities.TurnoVoluntario.list("-date", 200);
    const startDate = weekStart || new Date().toISOString().split('T')[0];
    const endDate = new Date(new Date(startDate).getTime() + 7 * 86400000).toISOString().split('T')[0];
    const weekTurnos = turnos.filter(t => t.date >= startDate && t.date <= endDate);

    // Group by area
    const byArea = {};
    for (const t of weekTurnos) {
      if (!byArea[t.area]) byArea[t.area] = [];
      byArea[t.area].push(t);
    }

    // Build document content
    const requests = [];
    let idx = 1;

    // Title
    const title = `Horarios de Voluntarios — Semana ${startDate}`;
    requests.push({ insertText: { location: { index: idx }, text: title + "\n" } });
    idx += title.length + 1;
    requests.push({ updateParagraphStyle: { range: { startIndex: 1, endIndex: idx }, paragraphStyle: { namedStyleType: "HEADING_1" }, fields: "namedStyleType" } });

    // Subtitle
    const subtitle = `Generado: ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}\n\n`;
    requests.push({ insertText: { location: { index: idx }, text: subtitle } });
    idx += subtitle.length;

    for (const [area, shifts] of Object.entries(byArea)) {
      const areaHeader = `${area}\n`;
      requests.push({ insertText: { location: { index: idx }, text: areaHeader } });
      const areaStart = idx;
      idx += areaHeader.length;
      requests.push({ updateParagraphStyle: { range: { startIndex: areaStart, endIndex: idx }, paragraphStyle: { namedStyleType: "HEADING_2" }, fields: "namedStyleType" } });

      for (const shift of shifts.sort((a, b) => a.date.localeCompare(b.date))) {
        const line = `• ${shift.date} — ${shift.time} — ${shift.voluntario_email || 'Sin asignar'} (${shift.status})\n`;
        requests.push({ insertText: { location: { index: idx }, text: line } });
        idx += line.length;
      }
      requests.push({ insertText: { location: { index: idx }, text: "\n" } });
      idx += 1;
    }

    if (Object.keys(byArea).length === 0) {
      const noData = "No hay turnos programados para esta semana.\n";
      requests.push({ insertText: { location: { index: idx }, text: noData } });
      idx += noData.length;
    }

    // Create Google Doc
    const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });
    if (!createRes.ok) {
      const err = await createRes.text();
      console.error("Google Docs create failed:", err);
      return Response.json({ error: "Failed to create document" }, { status: 500 });
    }
    const doc = await createRes.json();

    // Populate document
    const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${doc.documentId}:batchUpdate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ requests })
    });
    if (!updateRes.ok) {
      console.error("Google Docs update failed:", await updateRes.text());
    }

    return Response.json({
      success: true,
      documentId: doc.documentId,
      documentUrl: `https://docs.google.com/document/d/${doc.documentId}/edit`,
      shiftsCount: weekTurnos.length
    });
  } catch (error) {
    console.error("organizeVolunteerSchedule error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});