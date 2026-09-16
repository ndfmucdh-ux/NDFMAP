import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function HomeNextEventCard() {
  const today = new Date().toISOString().split('T')[0];
  const { data: event, isPending } = useQuery({
    queryKey: ['home-next-event', today],
    queryFn: async () => (await base44.entities.Evento.filter({ date: { $gte: today } }, 'date', 1))[0] || null,
    staleTime: 300000,
  });
  return (
    <article className="flex h-full flex-col rounded-2xl border border-calm-line bg-calm-paper p-5 font-body text-calm-ink">
      <h3 className="font-heading text-xl font-bold">Próximo encuentro</h3>
      {isPending ? <div role="status" aria-label="Cargando evento" className="mt-3 h-12 rounded-lg bg-calm-sand animate-pulse motion-reduce:animate-none" /> : event ? (
        <div className="mt-3 space-y-1 text-sm text-calm-muted">
          <p className="font-semibold text-calm-ink line-clamp-2">{event.title}</p>
          <p>Fecha: {event.date}{event.time ? ` · ${event.time}` : ''}</p>
          {event.location && <p className="line-clamp-1">Lugar: {event.location}</p>}
        </div>
      ) : <p className="mt-3 text-sm text-calm-muted">Los próximos encuentros aparecerán aquí.</p>}
      <Link to="/calendario" className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-3 text-sm underline decoration-calm-line underline-offset-4 hover:text-calm-sage">Ver encuentro <ArrowUpRight size={15} /></Link>
    </article>
  );
}