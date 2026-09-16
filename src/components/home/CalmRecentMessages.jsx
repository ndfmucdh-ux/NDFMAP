import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowUpRight, Play, User } from 'lucide-react';

export default function CalmRecentMessages() {
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: ['home-recent-messages'],
    queryFn: () => base44.entities.Sermon.filter({ network: { $ne: 'fcd' } }, '-created_date', 4),
    staleTime: 300000,
  });
  return (
    <section aria-labelledby="recent-messages-heading" className="bg-calm-slate text-calm-ink font-body">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div><h2 id="recent-messages-heading" className="font-heading text-3xl font-bold sm:text-4xl">Para tu semana</h2><p className="mt-1 text-lg text-calm-muted">Una palabra para tu camino.</p></div>
          <Link to="/blog-predicaciones" className="inline-flex min-h-11 items-center gap-1.5 text-sm underline decoration-calm-line underline-offset-4 hover:text-calm-sage">Ver mensajes <ArrowUpRight size={15} /></Link>
        </div>
        {isPending ? <div role="status" aria-label="Cargando mensajes" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map(i => <div key={i} className="h-56 rounded-2xl bg-calm-paper animate-pulse motion-reduce:animate-none" />)}</div> : isError ? <div role="alert"><p>No pudimos cargar los mensajes.</p><button onClick={() => refetch()} className="min-h-11 underline">Intentar de nuevo</button></div> : !data.length ? <p className="text-calm-muted">Los próximos mensajes aparecerán aquí.</p> : (
          <div className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {data.map(sermon => <Link key={sermon.id} to={`/sermon?id=${encodeURIComponent(sermon.id)}`} className="group w-64 shrink-0 snap-start lg:w-auto">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-calm-line bg-calm-paper">
                {sermon.thumbnail ? <img src={sermon.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-calm-muted"><Play size={28} strokeWidth={1.5} /></div>}
              </div>
              <h3 className="mt-3 font-heading text-lg font-bold leading-snug line-clamp-2">{sermon.title}</h3>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-calm-muted"><span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-calm-sand"><User size={10} /></span>{[sermon.speaker, sermon.duration].filter(Boolean).join(' · ')}</p>
            </Link>)}
          </div>
        )}
      </div>
    </section>
  );
}