import { motion } from 'framer-motion';
import { X, ImagePlus } from 'lucide-react';

export default function TourHeader({ current, total, onClose, onEditImage }) {
  const progress = ((current + 1) / total) * 100;
  return (
    <header className="shrink-0 px-5 pb-3 sm:px-8" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}>
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-calm-sage">Tour virtual</p>
        <div className="flex items-center gap-1">
          <span className="font-body text-xs tabular-nums text-calm-muted">{String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          {onEditImage && (
            <button type="button" onClick={onEditImage} aria-label="Cambiar imagen" className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-ink">
              <ImagePlus size={17} />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Cerrar tour" className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand hover:text-calm-ink">
            <X size={18} />
          </button>
        </div>
      </div>
      <div className="mx-auto mt-2 h-[2px] max-w-3xl overflow-hidden rounded-full bg-calm-line">
        <motion.div className="h-full bg-calm-sage" initial={false} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
      </div>
    </header>
  );
}