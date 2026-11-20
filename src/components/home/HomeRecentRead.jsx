import { Link } from 'react-router-dom';
import { ChevronRight, Mountain } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import { CARD, PHOTO, SHADE } from './veritasCard';

/** "Recently read" card (Veritas): the last chapter opened in the Bible reader on this device. */
export default function HomeRecentRead() {
  const tx = useTx();
  let last = null;
  try { last = JSON.parse(localStorage.getItem('ndfm_bible_last_read')); } catch { /* none */ }
  if (!last?.bookId) return null;
  return (
    <section className="mx-auto max-w-4xl px-5 pb-6 lg:px-10">
      <Link to={`/biblia?book=${last.bookId}&chapter=${last.chapter}${last.version ? `&version=${last.version}` : ''}`} className={`${CARD} block p-5`}>
        <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&q=70" alt="" loading="lazy" className={PHOTO} />
        <div className={SHADE} />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.25em] text-[#D9B972]">{tx('Leído recientemente', 'Recently read')}</p>
            <p className="mt-2 font-display text-3xl text-[#FAF5EB]">{last.bookName} {last.chapter}</p>
            {last.version && <p className="font-body text-sm text-[#E8E0D0]">{last.version}</p>}
          </div>
          <Mountain size={44} strokeWidth={1.1} className="shrink-0 text-[#D9B972]/70" />
          <ChevronRight size={20} className="shrink-0 text-[#D9B972]" />
        </div>
      </Link>
    </section>
  );
}