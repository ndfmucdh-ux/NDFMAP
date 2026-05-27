import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);

    // Only allow trigger invocations or admins
    const isTrigger = !!body?.event?.type;
    if (!isTrigger) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const evento = body.data;
    if (!evento || !evento.title || !evento.date) {
      return Response.json({ status: 'skipped', reason: 'No title or date' });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');

    // Build Google Calendar event
    const startDate = evento.date; // YYYY-MM-DD
    let startDateTime, endDateTime;

    if (evento.time) {
      // Parse time like "11:00 AM" or "7:00 PM"
      const timeParts = evento.time.match(/(\d+):(\d+)\s*(AM|PM)?/i);
      if (timeParts) {
        let hours = parseInt(timeParts[1]);
        const mins = timeParts[2] || '00';
        const period = (timeParts[3] || '').toUpperCase();
        if (period === 'PM' && hours < 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;
        startDateTime = `${startDate}T${String(hours).padStart(2, '0')}:${mins}:00`;
        const endHours = hours + 2; // Default 2hr duration
        endDateTime = `${startDate}T${String(endHours).padStart(2, '0')}:${mins}:00`;
      }
    }

    const calEvent = {
      summary: evento.title,
      description: evento.description || '',
      location: evento.location || '',
    };

    if (startDateTime) {
      calEvent.start = { dateTime: startDateTime, timeZone: 'America/Detroit' };
      calEvent.end = { dateTime: endDateTime, timeZone: 'America/Detroit' };
    } else {
      calEvent.start = { date: startDate };
      calEvent.end = { date: startDate };
    }

    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(calEvent)
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Google Calendar push failed:', errText);
      return Response.json({ error: 'Failed to create calendar event' }, { status: 500 });
    }

    const created = await res.json();
    return Response.json({ success: true, calendarEventId: created.id });
  } catch (error) {
    console.error('pushEventToGoogleCalendar error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});