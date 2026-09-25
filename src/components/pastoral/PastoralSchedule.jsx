import { Calendar, Clock } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function PastoralSchedule({ calendly, availability = false }) {
  const { lang } = useLanguage();
  const en = lang === 'en';
  if (!calendly) return <p role="status" className="py-8 text-center text-sm text-calm-muted">{en ? 'Scheduling information is unavailable right now.' : 'La información de horarios no está disponible en este momento.'}</p>;
  const items = availability ? calendly.availableSlots || [] : calendly.scheduledEvents || [];
  const title = availability ? (en ? 'Availability · Next 7 days' : 'Horarios disponibles · Próximos 7 días') : (en ? 'Weekly discipleship schedule' : 'Cronograma semanal de discipulado');
  return <section className="space-y-4"><h2 className="font-heading text-2xl text-calm-ink">{title}</h2>
    {!items.length && <p className="text-sm text-calm-muted">{en ? 'No scheduled meetings or available times.' : 'No hay reuniones u horarios disponibles.'}</p>}
    <div className="grid gap-4 md:grid-cols-2">{items.map((item, index) => <article key={item.uri || index} className="flex flex-col rounded-2xl border border-calm-line bg-calm-paper p-5">
      <h3 className="font-heading text-lg text-calm-ink">{availability ? item.event_type : item.name}</h3>
      {availability ? <><p className="mb-3 mt-1 text-xs text-calm-muted">{en ? 'Duration' : 'Duración'}: {item.duration} min</p>
        {item.slots?.length ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{item.slots.slice(0, 12).map((slot, i) => <div key={i} className="rounded-lg border border-calm-line bg-calm-sand p-2 text-center text-xs text-calm-ink">{new Date(slot.start_time).toLocaleString(lang, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>)}{item.slots.length > 12 && <p className="p-2 text-xs text-calm-sage">+{item.slots.length - 12} {en ? 'more' : 'más'}</p>}</div> : <p className="text-sm text-calm-muted">{en ? 'No availability this week.' : 'Sin horarios esta semana.'}</p>}
      </> : <><span className="mt-1 text-xs text-calm-sage">{item.status}</span><p className="mt-3 flex items-center gap-2 text-sm text-calm-ink"><Calendar size={15} className="shrink-0 text-calm-sage" />{new Date(item.start_time).toLocaleDateString(lang)}</p><p className="mb-4 mt-2 flex items-center gap-2 text-sm text-calm-muted"><Clock size={15} className="shrink-0" />{new Date(item.start_time).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })} – {new Date(item.end_time).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}</p>
        {item.location?.join_url && <a href={item.location.join_url} target="_blank" rel="noreferrer" className="mt-auto inline-flex min-h-11 items-center justify-center rounded-xl border border-calm-line bg-calm-sand px-4 py-2 text-center text-sm font-semibold text-calm-ink">{en ? 'Join meeting' : 'Unirse a la reunión'}</a>}
      </>}
    </article>)}</div>
  </section>;
}