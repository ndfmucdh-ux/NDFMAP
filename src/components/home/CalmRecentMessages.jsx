import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { ArrowUpRight, Play } from 'lucide-react';

const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } };

export default function CalmRecentMessages() {
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: ['home-recent-messages'],
    queryFn: () => base44.entities.Sermon.filter({ network: { $ne: 'fcd' } }, '-created_date', 4),
    staleTime: 300000,
  });
  return (
    <section aria-labelledby="recent-messages-heading" className="bg-calm-slate text-calm-ink font-body">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-14">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] text-calm-sage">Una palabra para tu camino</p>
            <h2 id="recent-messages-heading" className="metal-title mt-1 font-heading text-2xl font-bold sm:text-4xl">Para tu semana</h2>
          </div>
          <Link to="/blog-predicaciones" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs underline decoration-calm-line underline-offset-4 hover:text-calm-sage sm:text-sm">Ver todos <ArrowUpRight size={14} /></Link>
        </div>
        {isPending ? <div role="status" aria-label="Cargando mensajes" className="flex gap-3">{[1, 2, 3].map(i => <div key={i} className="h-40 w-52 shrink-0 rounded-2xl bg-calm-paper animate-pulse motion-reduce:animate-none" />)}</div>
        : isError ? <div role="alert"><p>No pudimos cargar los mensajes.</p><button onClick={() => refetch()} className="min-h-11 underline">Intentar de nuevo</button></div>
        : !data.length ? <p className="text-calm-muted">Los próximos mensajes aparecerán aquí.</p> : (
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} transition={{ staggerChildren: 0.1 }} className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible" style={{ scrollbarWidth: 'none' }}>
            {data.map(sermon => (
              <motion.div key={sermon.id} variants={item} className="w-[13.5rem] shrink-0 snap-start lg:w-auto">
                <Link to={`/sermon?id=${encodeURIComponent(sermon.id)}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-calm-line bg-calm-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
                  {sermon.thumbnail ? <img src={sermon.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-calm-muted"><Play size={28} strokeWidth={1.5} /></div>}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden="true" />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-transform duration-300 group-hover:scale-110"><Play size={12} fill="currentColor" /></span>
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <h3 className="font-heading text-[15px] font-bold leading-snug text-white line-clamp-2">{sermon.title}</h3>
                    <p className="mt-1 truncate text-[11px] text-white/75">{[sermon.speaker, sermon.duration].filter(Boolean).join(' · ')}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}