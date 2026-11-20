const PHOTO = 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=900&q=75';
const pad = (n) => String(n).padStart(2, '0');

/** Recurring "Power Sundays" service (Sundays 10:00 AM): the next `count` Sundays as calendar events. */
export default function powerSundays(count = 12) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i * 7);
    const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
    return {
      id: `ps_${date}`, title: 'Power Sundays', date, time: '10:00 AM', category: 'Servicio',
      location: 'Nación de Fe Michigan', image_url: PHOTO,
      description: 'Nuestro servicio dominical. Todos los domingos a las 10:00 AM.',
    };
  });
}