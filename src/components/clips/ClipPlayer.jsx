import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Share2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import ModalPortal from '@/components/shared/ModalPortal';
import { clipShareUrl, trackClip } from './clipConfig';

const roundBtn = 'flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-white/20 disabled:opacity-30';

/** Full-screen theater player with previous/next, autoplay-next and sharing. */
export default function ClipPlayer({ clips, index, onChange, onClose, canDelete, onDelete }) {
  const clip = clips[index];
  const go = (d) => { const n = index + d; if (n >= 0 && n < clips.length) onChange(n); };

  useEffect(() => { if (clip) trackClip(clip, 'view'); }, [clip?.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const share = async () => {
    const url = clipShareUrl(clip);
    trackClip(clip, 'share');
    if (navigator.share) return navigator.share({ title: clip.title, url }).catch(() => {});
    await navigator.clipboard.writeText(url);
    toast.success('Enlace copiado');
  };

  if (!clip) return null;
  return (
    <ModalPortal>
      <div role="dialog" aria-modal="true" aria-label={clip.title} className="fixed inset-0 z-[130] flex flex-col bg-black/95 font-body text-white"
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs tracking-[0.2em] text-white/60">{index + 1} / {clips.length}</span>
          <button type="button" onClick={onClose} aria-label="Cerrar" className={roundBtn}><X size={20} /></button>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-3">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Clip anterior" className={`${roundBtn} absolute left-3 z-10 hidden sm:flex`}><ChevronLeft size={22} /></button>
          <AnimatePresence mode="wait">
            <motion.video key={clip.id} src={clip.video_url} autoPlay playsInline controls onEnded={() => go(1)}
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.3 }}
              className="max-h-full w-auto max-w-full rounded-2xl bg-black object-contain shadow-2xl" />
          </AnimatePresence>
          <button type="button" onClick={() => go(1)} disabled={index === clips.length - 1} aria-label="Siguiente clip" className={`${roundBtn} absolute right-3 z-10 hidden sm:flex`}><ChevronRight size={22} /></button>
        </div>
        <div className="mx-auto flex w-full max-w-3xl items-end justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-heading text-lg font-bold leading-snug sm:text-2xl">{clip.title}</h2>
            {clip.speaker && <p className="mt-0.5 text-sm text-white/70">{clip.speaker}</p>}
            {clip.description && <p className="mt-2 line-clamp-2 text-sm text-white/60">{clip.description}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Clip anterior" className={`${roundBtn} sm:hidden`}><ChevronLeft size={20} /></button>
            <button type="button" onClick={() => go(1)} disabled={index === clips.length - 1} aria-label="Siguiente clip" className={`${roundBtn} sm:hidden`}><ChevronRight size={20} /></button>
            <button type="button" onClick={share} aria-label="Compartir" className={roundBtn}><Share2 size={18} /></button>
            {canDelete && <button type="button" onClick={() => onDelete(clip)} aria-label="Eliminar clip" className={`${roundBtn} text-red-300`}><Trash2 size={18} /></button>}
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}