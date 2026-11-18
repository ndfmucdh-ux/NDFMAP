import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { ArrowUpRight, Play } from 'lucide-react';
import sermonCover from '@/lib/sermonCover';

const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } };

export default function CalmRecentMessages() {
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: ['home-recent-messages'],
    queryFn: () => base44.entities.Sermon.filter({ network: { $ne: 'fcd' } }, '-created_date', 4),
    staleTime: 300000,
  });
  return (
    <section aria-labelledby="recent-messages-heading" className="bg-calm-sand text-calm-ink font-body">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 lg:px-10 lg:py-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] text-calm-sage">Una palabra para tu camino</p>
            <h2 id="recent-messages-heading" className="mt-1 font-heading text-2xl font-bold text-calm-ink sm:text-4xl">Para tu semana</h2>
          </div>
          <Link to="/blog-predicaciones" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs underline decoration-calm-line underline-offset-4 hover:text-calm-sage sm:text-sm">Ver todos <ArrowUpRight size={14} /></Link>
        </div>
        {isPending ? <div role="status" aria-label="Cargando mensajes" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">{[1, 2, 3, 4].map(i => <div key={i} className="aspect-[4/3] rounded-xl bg-calm-paper animate-pulse motion-reduce:animate-none" />)}</div>
        : isError ? <div role="alert"><p>No pudimos cargar los mensajes.</p><button onClick={() => refetch()} className="min-h-11 underline">Intentar de nuevo</button></div>
        : !data.length ? <p className="text-calm-muted">Los próximos mensajes aparecerán aquí.</p> : (
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} transition={{ staggerChildren: 0.1 }} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {data.map(sermon => (
              <motion.div key={sermon.id} variants={item}>
                <Link to={`/sermon?id=${encodeURIComponent(sermon.id)}`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-calm-line bg-calm-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
                  <img src={sermonCover(sermon)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden="true" />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-on-image ring-1 ring-white/50 backdrop-blur transition-transform duration-300 group-hover:scale-110"><Play size={12} fill="currentColor" /></span>
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <h3 className="font-heading text-[13px] font-bold leading-snug text-on-image line-clamp-2 sm:text-[15px]">{sermon.title}</h3>
                    <p className="mt-0.5 truncate text-[10px] text-white/75 sm:text-[11px]">{[sermon.speaker, sermon.duration].filter(Boolean).join(' · ')}</p>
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