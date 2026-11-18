import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Leaf, Users, Heart } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';

const ICONS = [Leaf, Users, Heart];
const MONTHS = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];

/** Home strip: next three events as soft cards. */
export default function HomeUpcomingEvents() {
  const tx = useTx();
  const today = new Date().toISOString().split('T')[0];
  const { data: events = [] } = useQuery({
    queryKey: ['home-upcoming-events', today],
    queryFn: async () => await base44.entities.Evento.filter({ date: { $gte: today } }, 'date', 3),
    staleTime: 300000,
  });
  if (!events.length) return null;
  return (
    <section aria-labelledby="home-upcoming" className="mx-auto max-w-6xl px-5 py-10 lg:px-10">
      <div className="flex items-center gap-4">
        <h2 id="home-upcoming" className="font-body text-xs font-semibold uppercase tracking-[0.25em] text-calm-muted">{tx('Próximos eventos', 'Upcoming events')}</h2>
        <span className="h-px flex-1 bg-calm-line" />
        <Link to="/calendario" className="inline-flex min-h-11 items-center gap-1 text-sm text-calm-sage hover:underline">{tx('Ver todos', 'View all')}<ArrowRight size={14} /></Link>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {events.map((ev, i) => { const Icon = ICONS[i % 3]; const [, m, day] = ev.date.split('-'); return (
          <Link key={ev.id} to="/calendario" className="card-soft group flex flex-col gap-3 p-5 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-calm-sage text-calm-paper"><Icon size={20} /></span>
            <p className="border-b border-calm-line pb-2 font-body text-xs font-semibold uppercase tracking-widest text-calm-muted">{MONTHS[Number(m) - 1]} {Number(day)}</p>
            <h3 className="font-display text-2xl leading-tight text-calm-ink">{ev.title}</h3>
            {ev.time && <p className="font-body text-sm text-calm-muted">{ev.time}</p>}
            <span className="mt-auto inline-flex items-center gap-1 border-b border-calm-ink/30 pb-0.5 self-start font-body text-xs font-semibold uppercase tracking-widest text-calm-ink">{tx('Más info', 'Learn more')}<ArrowRight size={13} /></span>
          </Link>
        ); })}
      </div>
    </section>
  );
}