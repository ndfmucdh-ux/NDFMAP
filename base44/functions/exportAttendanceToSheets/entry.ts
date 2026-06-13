import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !['admin', 'master_admin', 'super_admin', 'pastor', 'lider'].includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googlesheets");

    // Fetch attendance data
    const attendance = await base44.asServiceRole.entities.Asistencia.list("-date", 500);
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const monthData = attendance.filter(a => a.date >= monthStart);

    // Group by week
    const weeklyMap = {};
    for (const a of monthData) {
      const weekNum = Math.ceil(new Date(a.date).getDate() / 7);
      const key = `Semana ${weekNum}`;
      if (!weeklyMap[key]) weeklyMap[key] = { total: 0, presente: 0, categories: {} };
      weeklyMap[key].total++;
      if (a.status === 'presente') weeklyMap[key].presente++;
      const cat = a.category || 'otro';
      weeklyMap[key].categories[cat] = (weeklyMap[key].categories[cat] || 0) + 1;
    }

    const monthName = now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

    // Build spreadsheet data
    const headerRow = ["Semana", "Total Registros", "Presentes", "% Asistencia", "Servicio", "Clase", "Evento", "Fellowship", "Otro"];
    const dataRows = Object.entries(weeklyMap).sort().map(([week, d]) => [
      week, d.total, d.presente,
      d.total > 0 ? Math.round((d.presente / d.total) * 100) + "%" : "0%",
      d.categories.servicio || 0, d.categories.clase || 0,
      d.categories.evento || 0, d.categories.fellowship || 0, d.categories.otro || 0
    ]);

    // Summary row
    const totals = monthData.length;
    const presentes = monthData.filter(a => a.status === 'presente').length;
    dataRows.push(["TOTAL", totals, presentes, totals > 0 ? Math.round((presentes / totals) * 100) + "%" : "0%", "", "", "", "", ""]);

    // Create spreadsheet
    const createRes = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        properties: { title: `Asistencia — ${monthName}` },
        sheets: [{ properties: { title: "Resumen Mensual" } }]
      })
    });
    if (!createRes.ok) {
      console.error("Sheets create failed:", await createRes.text());
      return Response.json({ error: "Failed to create spreadsheet" }, { status: 500 });
    }
    const sheet = await createRes.json();
    const sheetId = sheet.spreadsheetId;

    // Write data
    const allRows = [headerRow, ...dataRows];
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A1:I${allRows.length}?valueInputOption=RAW`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ range: `A1:I${allRows.length}`, majorDimension: "ROWS", values: allRows })
    });

    return Response.json({
      success: true,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
      month: monthName,
      totalRecords: totals,
      presentCount: presentes
    });
  } catch (error) {
    console.error("exportAttendanceToSheets error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});