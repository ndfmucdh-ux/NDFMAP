import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Heart, Eye, Share2 } from 'lucide-react';
import { clipItem, formatCount } from './clipConfig';

/** Portrait clip card: the video is the cover, previews on hover, shows views/shares and a heart. */
export default function ClipCard({ clip, onOpen, saved, onToggleSave, large = false }) {
  const ref = useRef(null);
  const play = () => ref.current?.play().catch(() => {});
  const stop = () => { const v = ref.current; if (v) { v.pause(); v.currentTime = 0.5; } };

  return (
    <motion.div layout variants={clipItem} onMouseEnter={play} onMouseLeave={stop}
      className={`group relative overflow-hidden rounded-2xl border border-calm-line bg-calm-slate shadow-[0_18px_40px_-24px_rgb(0_0_0/0.6)] ${large ? 'aspect-[4/5] sm:aspect-[16/10]' : 'aspect-[9/14]'}`}>
      <button type="button" onClick={() => onOpen(clip)} onFocus={play} onBlur={stop} aria-label={`Ver clip: ${clip.title}`}
        className="absolute inset-0 block text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-calm-sage">
        <video ref={ref} src={`${clip.video_url}#t=0.5`} poster={clip.thumbnail_url || undefined} muted playsInline loop preload="metadata"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" aria-hidden="true" />
        {clip.category && (
          <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/50 px-2.5 py-1 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">{clip.category}</span>
        )}
        <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/40 backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-white/25">
          <Play size={20} fill="currentColor" className="ml-0.5" />
        </span>
        <span className="absolute inset-x-0 bottom-0 block p-4">
          <span className={`block font-heading font-bold leading-snug text-white line-clamp-2 ${large ? 'text-xl sm:text-3xl' : 'text-[15px] sm:text-base'}`}>{clip.title}</span>
          {clip.speaker && <span className="mt-1 block truncate font-body text-xs text-white/80">{clip.speaker}</span>}
          <span className="mt-2 flex items-center gap-3 font-body text-[11px] font-semibold text-white/85">
            <span className="inline-flex items-center gap-1"><Eye size={13} aria-hidden="true" />{formatCount(clip.views)}<span className="sr-only"> vistas</span></span>
            <span className="inline-flex items-center gap-1"><Share2 size={12} aria-hidden="true" />{formatCount(clip.shares)}<span className="sr-only"> compartidos</span></span>
          </span>
        </span>
      </button>
      <motion.button type="button" whileTap={{ scale: 0.8 }} onClick={() => onToggleSave(clip)}
        aria-pressed={saved} aria-label={saved ? 'Quitar de guardados' : 'Guardar clip'}
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-black/70">
        <Heart size={18} className={saved ? 'fill-red-500 text-red-500' : ''} />
      </motion.button>
    </motion.div>
  );
}