import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function TourControls({ current, total, onPrev, onNext, onSelect, onFinish, finishLabel }) {
  const isLast = current === total - 1;
  return (
    <nav aria-label="Navegación del tour" className="shrink-0 border-t border-calm-line bg-calm-bg/95 px-5 pt-3 backdrop-blur-md sm:px-8 pb-[calc(env(safe-area-inset-bottom)+66px)] lg:pb-5">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <button type="button" onClick={onPrev} disabled={current === 0} aria-label="Anterior" className="flex h-11 w-11 items-center justify-center rounded-full border border-calm-line text-calm-ink transition-opacity disabled:opacity-30">
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <button key={i} type="button" onClick={() => onSelect(i)} aria-label={`Paso ${i + 1}`} aria-current={i === current ? 'step' : undefined} className="flex h-6 items-center">
              <motion.span initial={false} animate={{ width: i === current ? 20 : 6 }} className={`block h-1.5 rounded-full ${i === current ? 'bg-calm-sage' : 'bg-calm-line'}`} />
            </button>
          ))}
        </div>
        {isLast ? (
          <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={onFinish} className="min-h-11 rounded-full bg-calm-sage px-5 font-body text-sm font-semibold text-calm-paper">
            {finishLabel}
          </motion.button>
        ) : (
          <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={onNext} aria-label="Siguiente" className="flex h-11 w-11 items-center justify-center rounded-full bg-calm-sage text-calm-paper">
            <ChevronRight size={18} />
          </motion.button>
        )}
      </div>
    </nav>
  );
}