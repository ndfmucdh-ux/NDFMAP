import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowUpRight, Play } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { clipItem } from '@/components/clips/clipConfig';

/** Home entry to the Clips media page: latest clips as portrait cards. */
export default function HomeClipsSection() {
  const { data = [], isPending } = useQuery({
    queryKey: ['home-clips'],
    queryFn: () => base44.functions.invoke('listClips', { limit: 4 }).then(res => res.data.clips),
    staleTime: 300000,
  });
  return (
    <section aria-labelledby="home-clips-heading" className="bg-calm-sand text-calm-ink font-body">
      <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8 lg:px-10 lg:py-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-calm-sage">Momentos de la palabra</p>
            <h2 id="home-clips-heading" className="metal-title mt-1 font-heading text-2xl font-bold sm:text-4xl">Clips</h2>
          </div>
          <Link to="/clips" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs underline decoration-calm-line underline-offset-4 hover:text-calm-sage sm:text-sm">Ver todos <ArrowUpRight size={14} /></Link>
        </div>
        {isPending ? (
          <div role="status" aria-label="Cargando clips" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">{[1, 2, 3, 4].map(i => <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-calm-paper motion-reduce:animate-none" />)}</div>
        ) : (
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} transition={{ staggerChildren: 0.1 }} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {data.map(clip => (
              <motion.div key={clip.id} variants={clipItem}>
                <Link to={`/clips?clip=${encodeURIComponent(clip.id)}`} className="gold-glow group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-[#D9B972]/25 bg-calm-slate">
                  <video src={`${clip.video_url}#t=0.5`} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden="true" />
                  <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-on-image ring-1 ring-white/40 backdrop-blur"><Play size={13} fill="currentColor" /></span>
                  <h3 className="absolute inset-x-0 bottom-0 px-3 pb-3 pt-6 font-display text-[15px] font-semibold normal-case leading-tight tracking-normal text-on-image bg-gradient-to-t from-black/70 to-transparent">{clip.title}</h3>
                </Link>
              </motion.div>
            ))}
            {!data.length && (
              <Link to="/clips" className="col-span-2 flex min-h-32 items-center justify-center rounded-2xl border border-calm-line bg-calm-paper font-semibold sm:col-span-4">Explorar clips <ArrowUpRight size={14} className="ml-1" /></Link>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}