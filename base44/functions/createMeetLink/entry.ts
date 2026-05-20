import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { title, description, startTime, endTime } = await req.json();

    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googlemeet");

    // Google Meet links are created via Google Calendar events with conferenceData
    const event = {
      summary: title || "Sesión de Grupo Pequeño — NDFM",
      description: description || "Sesión virtual de grupo pequeño - Nación de Fe Michigan",
      start: { dateTime: startTime || new Date(Date.now() + 3600000).toISOString(), timeZone: "America/Detroit" },
      end: { dateTime: endTime || new Date(Date.now() + 7200000).toISOString(), timeZone: "America/Detroit" },
      conferenceData: {
        createRequest: {
          requestId: `ndfm-meet-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" }
        }
      }
    };

    const res = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(event)
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Google Meet creation failed:", err);
      return Response.json({ error: "Failed to create Meet link" }, { status: 500 });
    }

    const data = await res.json();
    const meetLink = data.conferenceData?.entryPoints?.find(e => e.entryPointType === "video")?.uri || null;

    return Response.json({
      success: true,
      meetLink,
      eventId: data.id,
      eventLink: data.htmlLink
    });
  } catch (error) {
    console.error("createMeetLink error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});