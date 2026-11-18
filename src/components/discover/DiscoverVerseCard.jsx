import { Link } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import { localRef, readHref } from '@/components/foryou/forYouUtils';

/** One curated verse with a link to read it and a button for an AI reflection. */
export default function DiscoverVerseCard({ verse, lang, tx, onDevotional }) {
  return (
    <article className="card-soft p-5">
      <p lang="en" className="font-display text-lg italic leading-relaxed text-calm-ink">“{verse.text}”</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-cinzel text-sm text-calm-accent">{localRef(verse.ref, lang)}</span>
        <span className="rounded-full bg-calm-sand px-2.5 py-0.5 font-body text-xs capitalize text-calm-muted">{verse.theme}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onDevotional(verse)} className="btn-secondary min-h-11 text-xs">
          <Sparkles className="h-4 w-4" /> {tx('Reflexión', 'Reflection')}
        </button>
        <Link to={readHref(verse.ref)} className="btn-primary min-h-11 text-xs">
          <BookOpen className="h-4 w-4" /> {tx('Leer', 'Read')}
        </Link>
      </div>
    </article>
  );
}