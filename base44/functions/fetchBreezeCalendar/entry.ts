import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

function parseICalEvents(icalText) {
  const events = [];
  const blocks = icalText.split("BEGIN:VEVENT");
  
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].split("END:VEVENT")[0];
    const get = (key) => {
      const regex = new RegExp(`${key}[^:]*:(.*)`, "i");
      const match = block.match(regex);
      return match ? match[1].trim().replace(/\\n/g, "\n").replace(/\\,/g, ",") : "";
    };
    
    const dtstart = get("DTSTART");
    const summary = get("SUMMARY");
    const description = get("DESCRIPTION");
    const location = get("LOCATION");
    
    if (!summary || !dtstart) continue;
    
    // Parse date (YYYYMMDD or YYYYMMDDTHHMMSS or YYYYMMDDTHHMMSSZ)
    let dateStr = "";
    let timeStr = "";
    try {
      const cleaned = dtstart.replace(/[^0-9T]/g, "");
      if (cleaned.length >= 8) {
        const y = cleaned.slice(0, 4);
        const m = cleaned.slice(4, 6);
        const d = cleaned.slice(6, 8);
        dateStr = `${y}-${m}-${d}`;
        
        if (cleaned.length >= 13) {
          const hh = parseInt(cleaned.slice(9, 11));
          const mm = cleaned.slice(11, 13);
          const ampm = hh >= 12 ? "PM" : "AM";
          const h12 = hh === 0 ? 12 : hh > 12 ? hh - 12 : hh;
          timeStr = `${h12}:${mm} ${ampm}`;
        }
      }
    } catch (e) {}
    
    if (dateStr) {
      events.push({
        title: summary,
        date: dateStr,
        time: timeStr,
        location: location,
        description: description.slice(0, 500),
        category: "Iglesia",
        source: "breeze"
      });
    }
  }
  
  return events;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const BREEZE_ICAL_URL = Deno.env.get("BREEZE_ICAL_URL");
    if (!BREEZE_ICAL_URL) {
      return Response.json({ error: 'BREEZE_ICAL_URL not configured' }, { status: 500 });
    }

    const response = await fetch(BREEZE_ICAL_URL);
    if (!response.ok) {
      return Response.json({ error: 'Failed to fetch Breeze calendar', status: response.status }, { status: 500 });
    }
    
    const icalText = await response.text();
    const events = parseICalEvents(icalText);
    
    return Response.json({ events, count: events.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});