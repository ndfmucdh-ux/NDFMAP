// Weekly services (local time): Sunday 10:00, Wednesday 19:00.
const SERVICES = [
  { day: 0, hour: 10, es: 'Power Sunday', en: 'Power Sunday' },
  { day: 3, hour: 19, es: 'Dimensions', en: 'Dimensions' },
];

const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function nextService(now = new Date()) {
  const options = SERVICES.map((s) => {
    const d = new Date(now);
    d.setHours(s.hour, 0, 0, 0);
    d.setDate(d.getDate() + ((s.day - d.getDay() + 7) % 7));
    if (d <= now) d.setDate(d.getDate() + 7);
    return { ...s, at: d };
  });
  return options.sort((a, b) => a.at - b.at)[0];
}

/** Leave-by time and tips from drive time + forecast for the service day. */
export function buildAdvice(trip, now = new Date()) {
  const service = nextService(now);
  const weather = trip.forecast.find((f) => f.date === localDate(service.at)) || null;
  const type = weather?.type || '';
  const snow = /SNOW|SLEET|ICE|FREEZING/.test(type);
  const rain = !snow && (weather?.rain ?? 0) >= 50;
  const trafficExtra = Math.max(0, trip.durationSec - trip.typicalSec);
  const extraMin = snow ? 15 : rain ? 10 : 0;
  const leaveAt = new Date(service.at.getTime() - (trip.durationSec + 10 * 60 + extraMin * 60) * 1000);
  return { service, weather, snow, rain, extraMin, heavyTraffic: trafficExtra > 5 * 60, leaveAt };
}