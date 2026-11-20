import { ChevronLeft, ChevronRight } from 'lucide-react';
import useTx from '@/components/conectar/useTx';

/** Floating chapter bar above the tab bar (phones and tablets): previous, current chapter, next. */
export default function BibleReadingBar({ book, chapter, loading, onPrev, onNext }) {
  const tx = useTx();
  const btn = 'inline-flex h-11 w-11 items-center justify-center rounded-full text-calm-ink transition-colors hover:bg-calm-sand disabled:opacity-30';
  return (
    <div
      className="fixed left-1/2 z-[51] flex -translate-x-1/2 items-center gap-1 rounded-full border border-calm-line bg-calm-paper/95 px-2 shadow-lg backdrop-blur-xl lg:hidden"
      style={{ bottom: 'calc(64px + env(safe-area-inset-bottom))' }}
    >
      <button type="button" disabled={chapter <= 1 || loading} onClick={onPrev} aria-label={tx('Capítulo anterior', 'Previous chapter')} className={btn}><ChevronLeft size={20} /></button>
      <span className="min-w-[8.5rem] px-2 text-center font-cinzel text-sm text-calm-ink">{book.name} {chapter}</span>
      <button type="button" disabled={chapter >= book.chapters || loading} onClick={onNext} aria-label={tx('Capítulo siguiente', 'Next chapter')} className={btn}><ChevronRight size={20} /></button>
    </div>
  );
}