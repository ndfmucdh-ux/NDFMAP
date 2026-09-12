import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowUpRight, Play } from 'lucide-react';

export default function CalmRecentMessages() {
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: ['home-recent-messages'],
    queryFn: () => base44.entities.Sermon.filter({ network: { $ne: 'fcd' } }, '-created_date', 3),
    staleTime: 300000,
  });
  return (
    <section aria-labelledby="recent-messages-heading" className="bg-calm-slate text-calm-paper font-body">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-5 mb-8">
          <div><p className="text-xs tracking-widest uppercase text-calm-paper/75 mb-3">Para tu semana</p><h2 id="recent-messages-heading" className="font-display font-normal text-3xl sm:text-4xl">Una palabra para tu camino.</h2></div>
          <Link to="/blog-predicaciones" className="inline-flex min-h-11 items-center gap-2 text-sm text-calm-paper underline underline-offset-4">Ver mensajes <ArrowUpRight size={16} /></Link>
        </div>
        {isPending ? <div role="status" aria-label="Cargando mensajes" className="grid sm:grid-cols-3 gap-5">{[1, 2, 3].map(i => <div key={i} className="h-64 rounded-2xl bg-calm-paper/10 animate-pulse motion-reduce:animate-none" />)}</div> : isError ? <div role="alert"><p>No pudimos cargar los mensajes.</p><button onClick={() => refetch()} className="underline min-h-11">Intentar de nuevo</button></div> : !data.length ? <p className="text-calm-paper/80">Los próximos mensajes aparecerán aquí.</p> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.map(sermon => <Link key={sermon.id} to={`/sermon?id=${encodeURIComponent(sermon.id)}`} className="rounded-2xl overflow-hidden border border-calm-paper/20 bg-calm-paper/5 hover:bg-calm-paper/10 transition-colors">
              {sermon.thumbnail ? <img src={sermon.thumbnail} alt="" loading="lazy" className="aspect-video w-full object-cover" /> : <div className="aspect-video bg-calm-paper/10 flex items-center justify-center"><Play size={28} strokeWidth={1.5} /></div>}
              <div className="p-5"><h3 className="font-display font-normal text-2xl leading-snug">{sermon.title}</h3><p className="text-sm text-calm-paper/75 mt-3">{[sermon.speaker, sermon.duration].filter(Boolean).join(' · ')}</p></div>
            </Link>)}
          </div>
        )}
      </div>
    </section>
  );
}