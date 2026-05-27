import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);

    // Only allow trigger invocations (entity automation payload includes `event`)
    // or admin users. Block anonymous / regular-user direct invocations.
    const isTriggerInvocation = !!body.event && !!body.event.type;
    if (!isTriggerInvocation) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const attendance = body.data;
    if (!attendance || !attendance.user_email) {
      return Response.json({ status: 'skipped', reason: 'No attendance data' });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlesheets');

    // Find or create this month's spreadsheet tracked in SyncState
    const now = new Date();
    const monthKey = `attendance_sheet_${now.getFullYear()}_${now.getMonth() + 1}`;
    const monthName = now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

    const syncStates = await base44.asServiceRole.entities.SyncState.filter({ sync_type: monthKey });
    let sheetId;

    if (syncStates.length > 0 && syncStates[0].sync_token) {
      sheetId = syncStates[0].sync_token;
      // Verify sheet still exists
      const checkRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!checkRes.ok) sheetId = null;
    }

    if (!sheetId) {
      // Create new spreadsheet for this month
      const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          properties: { title: `📊 Asistencia NDFM — ${monthName}` },
          sheets: [{ properties: { title: 'Registros' } }]
        })
      });
      if (!createRes.ok) {
        console.error('Sheets create failed:', await createRes.text());
        return Response.json({ error: 'Failed to create spreadsheet' }, { status: 500 });
      }
      const sheet = await createRes.json();
      sheetId = sheet.spreadsheetId;

      // Write header row
      await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A1:H1?valueInputOption=RAW`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          range: 'A1:H1',
          majorDimension: 'ROWS',
          values: [['Fecha', 'Nombre', 'Email', 'Evento', 'Categoría', 'Estado', 'Campus', 'Hora Registro']]
        })
      });

      // Save sheet ID in SyncState
      if (syncStates.length > 0) {
        await base44.asServiceRole.entities.SyncState.update(syncStates[0].id, { sync_token: sheetId, last_sync: now.toISOString() });
      } else {
        await base44.asServiceRole.entities.SyncState.create({ sync_type: monthKey, sync_token: sheetId, last_sync: now.toISOString() });
      }
    }

    // Resolve campus name
    let campusName = attendance.campus_id || 'Principal';
    if (attendance.campus_id) {
      try {
        const campuses = await base44.asServiceRole.entities.Campus.filter({ id: attendance.campus_id });
        if (campuses.length > 0) campusName = campuses[0].name;
      } catch (e) { /* use ID as fallback */ }
    }

    // Append the new row
    const newRow = [
      attendance.date || now.toISOString().split('T')[0],
      attendance.user_name || '',
      attendance.user_email,
      attendance.event_name || '',
      attendance.category || 'otro',
      attendance.status || 'presente',
      campusName,
      now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Detroit' })
    ];

    const appendRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A:H:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: [newRow] })
      }
    );

    if (!appendRes.ok) {
      console.error('Sheets append failed:', await appendRes.text());
      return Response.json({ error: 'Failed to append row' }, { status: 500 });
    }

    // Update last sync
    if (syncStates.length > 0) {
      const count = (syncStates[0].last_count || 0) + 1;
      await base44.asServiceRole.entities.SyncState.update(syncStates[0].id, { last_sync: now.toISOString(), last_count: count });
    }

    return Response.json({ success: true, sheetId, row: newRow });
  } catch (error) {
    console.error('autoAttendanceToSheets error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});