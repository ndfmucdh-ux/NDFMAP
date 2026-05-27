import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { data, event } = body;

    // Only allow trigger invocations (entity automation payload includes `event.type`)
    // or admin users. Block anonymous / regular-user direct invocations.
    const isTriggerInvocation = !!event && !!event.type;
    if (!isTriggerInvocation) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (!data || !data.title) {
      return Response.json({ success: false, message: "No event data" });
    }

    // Only generate Meet link for group-related events
    const groupKeywords = ["grupo", "cell", "casa de vida", "pequeño", "small group", "reunión", "fellowship", "estudio"];
    const title = (data.title || "").toLowerCase();
    const category = (data.category || "").toLowerCase();
    const isGroupEvent = groupKeywords.some(kw => title.includes(kw) || category.includes(kw));

    if (!isGroupEvent) {
      return Response.json({ success: false, message: "Not a group event, skipping Meet link" });
    }

    // Generate Google Meet link
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googlemeet");

    const startTime = data.date && data.time
      ? new Date(`${data.date}T${data.time.replace(/\s*(AM|PM)/i, (m, p) => { return ''; })}:00`).toISOString()
      : new Date(Date.now() + 86400000).toISOString();
    const endTime = new Date(new Date(startTime).getTime() + 7200000).toISOString();

    const calEvent = {
      summary: data.title,
      description: data.description || `Evento: ${data.title} — Nación de Fe Michigan`,
      start: { dateTime: startTime, timeZone: "America/Detroit" },
      end: { dateTime: endTime, timeZone: "America/Detroit" },
      conferenceData: {
        createRequest: {
          requestId: `ndfm-event-${event.entity_id}-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" }
        }
      }
    };

    const res = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(calEvent)
    });

    if (!res.ok) {
      console.error("Google Meet creation failed:", await res.text());
      return Response.json({ success: false, error: "Meet creation failed" });
    }

    const calData = await res.json();
    const meetLink = calData.conferenceData?.entryPoints?.find(e => e.entryPointType === "video")?.uri || null;

    if (meetLink) {
      // Update the event with the Meet link in the location field
      await base44.asServiceRole.entities.Evento.update(event.entity_id, {
        location: `${data.location ? data.location + ' | ' : ''}Google Meet: ${meetLink}`
      });
    }

    return Response.json({ success: true, meetLink, eventId: event.entity_id });
  } catch (error) {
    console.error("autoCreateMeetForEvent error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});