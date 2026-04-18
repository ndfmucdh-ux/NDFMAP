import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { title, description, start_time, end_time, location, attendee_email, type } = body;

    if (!title || !start_time) {
      return Response.json({ error: 'title and start_time are required' }, { status: 400 });
    }

    // Create event on Google Calendar
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');

    const event = {
      summary: title,
      description: description || '',
      start: { dateTime: start_time, timeZone: 'America/Detroit' },
      end: { dateTime: end_time || new Date(new Date(start_time).getTime() + 60 * 60 * 1000).toISOString(), timeZone: 'America/Detroit' },
      location: location || '',
      attendees: attendee_email ? [{ email: attendee_email }, { email: user.email }] : [{ email: user.email }],
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 30 }, { method: 'email', minutes: 60 }] },
    };

    const gcRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?sendUpdates=all', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });

    let gcEvent = null;
    if (gcRes.ok) {
      gcEvent = await gcRes.json();
    }

    // Create a task in the pastoral workflow
    await base44.asServiceRole.entities.EventoTarea.create({
      title: `📅 Cita: ${title}`,
      description: `Reservada por ${user.full_name || user.email}.\n${description || ''}`,
      assigned_to: attendee_email || user.email,
      assigned_name: user.full_name || user.email,
      status: 'pendiente',
      priority: 'media',
      scope: 'general',
      type: 'tarea',
      due_date: start_time.split('T')[0],
    });

    // Also create entity record for the booking
    await base44.asServiceRole.entities.CitaMentoria.create({
      user_email: user.email,
      user_name: user.full_name || user.email,
      mentor_email: attendee_email || '',
      date: start_time.split('T')[0],
      time: new Date(start_time).toLocaleTimeString('es-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'America/Detroit' }),
      type: type || 'mentoria',
      status: 'confirmada',
      notes: description || '',
      google_event_id: gcEvent?.id || '',
    });

    return Response.json({
      success: true,
      googleEvent: gcEvent ? { id: gcEvent.id, htmlLink: gcEvent.htmlLink } : null,
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});