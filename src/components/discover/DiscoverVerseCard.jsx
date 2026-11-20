import { Link } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import { localRef, readHref } from '@/components/foryou/forYouUtils';

/** Compact Veritas verse card: dark surface, gold reference, small actions in one row. */
export default function DiscoverVerseCard({ verse, lang, tx, onDevotional }) {
  return (
    <article className="gold-glow relative overflow-hidden rounded-2xl border border-[#D9B972]/25 bg-[#0d0c0b] p-3.5 text-[#FAF5EB]">
      <p lang="en" className="line-clamp-4 font-display text-[17px] italic leading-snug">“{verse.text}”</p>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="block truncate font-cinzel text-xs text-[#D9B972]">{localRef(verse.ref, lang)}</span>
          <span className="font-body text-[10px] capitalize text-[#E8E0D0]/70">{verse.theme}</span>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={() => onDevotional(verse)} aria-label={tx('Reflexión', 'Reflection')} className="flex h-10 items-center gap-1 rounded-full border border-[#D9B972]/40 px-3 font-body text-xs text-[#D9B972]">
            <Sparkles className="h-3.5 w-3.5" /> {tx('Reflexión', 'Reflection')}
          </button>
          <Link to={readHref(verse.ref)} aria-label={tx('Leer', 'Read')} className="flex h-10 items-center gap-1 rounded-full bg-[#D9B972] px-3 font-body text-xs font-semibold text-[#1c1a18]">
            <BookOpen className="h-3.5 w-3.5" /> {tx('Leer', 'Read')}
          </Link>
        </div>
      </div>
    </article>
  );
}