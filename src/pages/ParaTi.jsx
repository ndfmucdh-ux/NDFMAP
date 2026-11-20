import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, NotebookPen } from 'lucide-react';
import ForYouActionButton from '@/components/foryou/ForYouActionButton';
import { saveKeyVerseNote } from '@/components/foryou/forYouActions';
import useTx from '@/components/conectar/useTx';
import { useLanguage } from '@/context/LanguageContext';
import { FOR_YOU_META } from '@/lib/forYouMeta';
import { getForYouText } from '@/lib/forYouText';
import { localRef, readHref, useForYouProgress } from '@/components/foryou/forYouUtils';
import ForYouThemeCard from '@/components/foryou/ForYouThemeCard';

const TITLES = {
  men: ['Hombres', 'Men'], women: ['Mujeres', 'Women'], youth: ['Jóvenes', 'Youth'],
  kids: ['Niños', 'Kids'], marriage: ['Matrimonio', 'Marriage'], newBeliever: ['Nuevo creyente', 'New believer'],
};

/** Study themes for one audience, from the Veritas "For you" archive. */
export default function ParaTi() {
  const { category } = useParams();
  const tx = useTx();
  const { lang } = useLanguage();
  const [openTheme, setOpenTheme] = useState(0);
  const [done, toggleDone] = useForYouProgress(category);
  const meta = FOR_YOU_META[category];
  const text = meta && getForYouText(lang === 'en' ? 'en' : 'es', category);
  if (!meta || !text) return <Navigate to="/home" replace />;
  const [es, en] = TITLES[category];
  return (
    <div className="min-h-screen bg-calm-bg px-4 pb-28 pt-6">
      <div className="mx-auto max-w-2xl space-y-4">
        <Link to="/home" className="inline-flex min-h-11 items-center gap-1 font-body text-sm text-calm-muted"><ChevronLeft className="h-4 w-4" />{tx('Inicio', 'Home')}</Link>
        <header>
          <h1 className="font-display text-4xl text-calm-ink">{tx(es, en)}</h1>
          <p className="mt-1 font-body text-sm text-calm-accent">{text.sub}</p>
          <p className="mt-3 font-body text-sm leading-relaxed text-calm-muted">{text.intro}</p>
          <p className="mt-2 font-body text-xs text-calm-muted">{done.length}/{meta.themes.length} {tx('temas completados', 'themes completed')}</p>
        </header>
        <div className="card-soft p-4">
          <Link to={readHref(meta.key)} className="block">
            <p className="font-body text-[11px] uppercase tracking-[0.16em] text-calm-accent">{tx('Versículo clave', 'Key verse')}</p>
            <p className="mt-2 font-display text-lg italic leading-snug text-calm-ink">“{text.keyText}”</p>
            <p className="mt-2 font-cinzel text-sm text-calm-accent">{localRef(meta.key, lang)}</p>
          </Link>
          <ForYouActionButton
            action={() => saveKeyVerseNote(meta.key, text.keyText, localRef(meta.key, lang))}
            doneMessage={tx('Guardado en tus notas', 'Saved to your notes')}
            className="btn-secondary mt-3 min-h-11 w-full">
            <NotebookPen className="h-4 w-4" /> {tx('Guardar como nota', 'Save as note')}
          </ForYouActionButton>
        </div>
        <div className="space-y-3">
          {meta.themes.map((theme, i) => (
            <ForYouThemeCard key={`${category}-${i}`} theme={theme} copy={text.themes[i] || ['', '', '', '']}
              isOpen={openTheme === i} isDone={done.includes(i)}
              onToggle={() => setOpenTheme(openTheme === i ? null : i)} onDone={() => toggleDone(i)} />
          ))}
        </div>
        {text.qs?.length > 0 && (
          <div className="card-soft p-4">
            <p className="font-body text-[11px] uppercase tracking-[0.16em] text-calm-accent">{tx('Preguntas para reflexionar', 'Questions to reflect on')}</p>
            <ul className="mt-2 space-y-2">{text.qs.map((q) => <li key={q} className="font-body text-sm text-calm-ink">• {q}</li>)}</ul>
          </div>
        )}
        <Link to={`/planes-lectura?cat=${meta.planCat}`} className="card-soft flex min-h-14 items-center gap-3 p-4">
          <BookOpen className="h-5 w-5 text-calm-accent" />
          <span className="flex-1 font-cinzel text-sm font-semibold text-calm-ink">{tx('Planes de lectura', 'Reading plans')}</span>
          <ChevronRight className="h-4 w-4 text-calm-muted" />
        </Link>
      </div>
    </div>
  );
}