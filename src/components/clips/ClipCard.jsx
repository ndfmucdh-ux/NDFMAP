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
      className={`gold-glow group relative overflow-hidden rounded-2xl border border-[#D9B972]/30 bg-[#0d0c0b] ${large ? 'aspect-[4/5] sm:aspect-[16/10]' : 'aspect-[9/14]'}`}>
      <button type="button" onClick={() => onOpen(clip)} onFocus={play} onBlur={stop} aria-label={`Ver clip: ${clip.title}`}
        className="absolute inset-0 block text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-calm-sage">
        <video ref={ref} src={`${clip.video_url}#t=0.5`} poster={clip.thumbnail_url || undefined} muted playsInline loop preload="metadata"
          className="absolute inset-0 h-full w-full object-cover opacity-80 [filter:grayscale(1)_contrast(1.1)] transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" aria-hidden="true" />
        {clip.category && (
          <span className="absolute left-3 top-3 rounded-full border border-[#D9B972]/40 bg-black/60 px-2 py-0.5 font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-[#D9B972] backdrop-blur">{clip.category}</span>
        )}
        <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-[#D9B972] ring-1 ring-[#D9B972]/60 backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-white/25">
          <Play size={20} fill="currentColor" className="ml-0.5" />
        </span>
        <span className="absolute inset-x-0 bottom-0 block p-4">
          <span className={`block font-display font-medium normal-case tracking-normal leading-tight text-[#FAF5EB] line-clamp-2 ${large ? 'text-xl sm:text-3xl' : 'text-[14px] sm:text-base'}`}>{clip.title}</span>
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
        <Heart size={18} className={saved ? 'fill-[#D9B972] text-[#D9B972]' : ''} />
      </motion.button>
    </motion.div>
  );
}