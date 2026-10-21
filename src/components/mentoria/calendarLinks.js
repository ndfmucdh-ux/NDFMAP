/** "Add to my calendar" helpers — each member saves sessions to their own calendar, no account linking needed. */
const LOCATION = 'Nación de Fe Michigan, 1601 Arboretum Dr SE 304, Grand Rapids, MI 49546';
const stamp = d => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

export function sessionRange(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:\d{2}$/.test(time || '')) return null;
  const start = new Date(`${date}T${time}:00`);
  return { start, end: new Date(start.getTime() + 60 * 60 * 1000) };
}

export function googleCalendarUrl({ title, details, start, end }) {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: title, details: details || '', location: LOCATION, dates: `${stamp(start)}/${stamp(end)}` });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function downloadIcs({ id, title, details, start, end }) {
  const esc = s => (s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NDFM//Mentoria//ES', 'BEGIN:VEVENT', `UID:${id}@ndfm`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(details)}`, `LOCATION:${esc(LOCATION)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'mentoria.ics'; a.click();
  URL.revokeObjectURL(url);
}