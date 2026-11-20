import { Car, Clock, Navigation, CloudRain, Snowflake, AlertTriangle, Sun } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import { calmCard, calmPrimary, calmEyebrow } from '@/components/conectar/connectStyles';
import { buildAdvice } from './tripAdvice';

const fmtTime = (d, lang) => d.toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' });
const fmtDay = (d, lang) => d.toLocaleDateString(lang, { weekday: 'long', month: 'short', day: 'numeric' });

export default function TripResult({ trip }) {
  const tx = useTx();
  const lang = tx('es-US', 'en-US');
  const a = buildAdvice(trip);
  const minutes = Math.round(trip.durationSec / 60);
  const WeatherIcon = a.snow ? Snowflake : a.rain ? CloudRain : Sun;

  return (
    <div className="space-y-4">
      <section className={`${calmCard} p-6`}>
        <p className={calmEyebrow}>{tx('Sede más cercana', 'Closest location')}</p>
        <h3 className="mt-1 font-heading text-xl">{trip.campus.name}</h3>
        <p className="mt-1 font-body text-sm text-calm-muted">{trip.campus.address}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-calm-sand/60 p-4"><Car size={18} className="text-[#D9B972]" /><p className="mt-2 font-heading text-2xl">{minutes} min</p><p className="font-body text-xs text-calm-muted">{tx('con tráfico actual', 'with current traffic')}</p></div>
          <div className="rounded-2xl bg-calm-sand/60 p-4"><Navigation size={18} className="text-[#D9B972]" /><p className="mt-2 font-heading text-2xl">{trip.miles} mi</p><p className="font-body text-xs text-calm-muted">{tx('distancia', 'distance')}</p></div>
        </div>
        {trip.map && <img src={trip.map} alt={tx('Mapa de la ruta', 'Route map')} className="mt-4 w-full rounded-2xl border border-calm-line" />}
        <a href={trip.directionsUrl} target="_blank" rel="noopener noreferrer" className={`${calmPrimary} mt-4`}><Navigation size={16} />{tx('Abrir en Google Maps', 'Open in Google Maps')}</a>
      </section>

      <section className={`${calmCard} p-6`}>
        <p className={calmEyebrow}>{tx('Plan de viaje', 'Travel plan')}</p>
        <h3 className="mt-1 font-heading text-xl">{a.service.es} · <span className="capitalize">{fmtDay(a.service.at, lang)}</span>, {fmtTime(a.service.at, lang)}</h3>
        <p className="mt-3 flex items-center gap-2 font-body text-base font-semibold text-[#D9B972]"><Clock size={18} />{tx('Sal a las', 'Leave by')} {fmtTime(a.leaveAt, lang)}</p>
        {a.weather && (
          <p className="mt-3 flex items-center gap-2 font-body text-sm text-calm-muted"><WeatherIcon size={18} className="shrink-0 text-[#D9B972]" />{a.weather.condition} · {Math.round(a.weather.max)}° / {Math.round(a.weather.min)}° · {tx('lluvia', 'rain')} {a.weather.rain}%</p>
        )}
        <ul className="mt-3 space-y-2 font-body text-sm text-calm-ink">
          {a.extraMin > 0 && <li className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-calm-accent" />{a.snow ? tx('Se espera nieve o hielo: añadimos 15 min extra. Maneja con cuidado.', 'Snow or ice expected: we added 15 extra min. Drive carefully.') : tx('Probable lluvia: añadimos 10 min extra.', 'Rain likely: we added 10 extra min.')}</li>}
          {a.heavyTraffic && <li className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-calm-accent" />{tx('Hay más tráfico de lo normal en este momento.', 'Traffic is heavier than usual right now.')}</li>}
          <li className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-[#D9B972]" />{tx('Incluye 10 min para estacionar y entrar.', 'Includes 10 min to park and walk in.')}</li>
        </ul>
      </section>

      {trip.streetView && (
        <section className={`${calmCard} overflow-hidden`}>
          <img src={trip.streetView} alt={tx('Vista de la entrada', 'Entrance view')} className="w-full" />
          <p className="p-4 font-body text-sm text-calm-muted">{tx('Así se ve la llegada a la iglesia.', 'This is what the church looks like when you arrive.')}</p>
        </section>
      )}
    </div>
  );
}