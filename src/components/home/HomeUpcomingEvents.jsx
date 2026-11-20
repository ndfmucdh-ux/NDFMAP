import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';
import HomeSectionHeader from '@/components/home/HomeSectionHeader';

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/** Home strip: next three events as compact rows with a date chip. */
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
    <section aria-label={tx('Próximos eventos', 'Upcoming events')} className="mx-auto max-w-3xl px-4 pb-6 pt-5 lg:px-8">
      <HomeSectionHeader label={tx('Próximos eventos', 'Upcoming events')} linkTo="/calendario" linkLabel={tx('Ver todos', 'View all')} />
      <div className="card-soft divide-y divide-calm-line">
        {events.map((ev) => { const [, m, day] = ev.date.split('-'); return (
          <Link key={ev.id} to="/calendario" className="flex min-h-14 items-center gap-3 px-3 py-2">
            <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-calm-sand leading-none">
              <span className="font-body text-[9px] font-semibold tracking-widest text-calm-muted">{MONTHS[Number(m) - 1]}</span>
              <span className="font-cinzel text-base text-calm-ink">{Number(day)}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-cinzel text-sm text-calm-ink">{ev.title}</span>
              {ev.time && <span className="block truncate font-body text-xs text-calm-muted">{ev.time}</span>}
            </span>
            <ChevronRight size={16} className="shrink-0 text-calm-muted" />
          </Link>
        ); })}
      </div>
    </section>
  );
}