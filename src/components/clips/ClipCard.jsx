import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { clipItem } from './clipConfig';

/** Portrait clip card: the video itself is the cover and previews silently on hover/focus. */
export default function ClipCard({ clip, onOpen, large = false }) {
  const ref = useRef(null);
  const play = () => ref.current?.play().catch(() => {});
  const stop = () => { const v = ref.current; if (v) { v.pause(); v.currentTime = 0.5; } };

  return (
    <motion.button
      type="button" layout variants={clipItem} whileTap={{ scale: 0.97 }}
      onClick={() => onOpen(clip)} onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}
      aria-label={`Ver clip: ${clip.title}`}
      className={`group relative block w-full overflow-hidden rounded-2xl border border-calm-line bg-calm-slate text-left shadow-[0_18px_40px_-24px_rgb(0_0_0/0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage ${large ? 'aspect-[4/5] sm:aspect-[16/10]' : 'aspect-[9/14]'}`}
    >
      <video ref={ref} src={`${clip.video_url}#t=0.5`} poster={clip.thumbnail_url || undefined} muted playsInline loop preload="metadata"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" aria-hidden="true" />
      {clip.category && (
        <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/50 px-2.5 py-1 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">{clip.category}</span>
      )}
      <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/40 backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-white/25">
        <Play size={20} fill="currentColor" className="ml-0.5" />
      </span>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className={`font-heading font-bold leading-snug text-white line-clamp-2 ${large ? 'text-xl sm:text-3xl' : 'text-[15px] sm:text-base'}`}>{clip.title}</h3>
        {clip.speaker && <p className="mt-1 truncate font-body text-xs text-white/80">{clip.speaker}</p>}
      </div>
    </motion.button>
  );
}