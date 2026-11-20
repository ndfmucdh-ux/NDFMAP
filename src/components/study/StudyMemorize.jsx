import { useState } from 'react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import useChapterText from '@/components/study/useChapterText';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ\s]/g, '').split(/\s+/).filter(Boolean);

/** Type a verse from memory and get word-by-word feedback. */
export default function StudyMemorize({ bookNum, chapter, tx }) {
  const { data = [], isPending } = useChapterText('BTX3', bookNum, chapter);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [shown, setShown] = useState(false);
  const [score, setScore] = useState(null);
  const verse = data[idx];
  if (isPending) return <p role="status" className="text-sm text-calm-muted">…</p>;
  if (!verse) return <p className="text-sm text-calm-muted">{tx('No hay versículos disponibles.', 'No verses available.')}</p>;

  const check = () => {
    const target = norm(verse.text);
    const typed = new Set(norm(input));
    setScore(Math.round((target.filter((w) => typed.has(w)).length / target.length) * 100));
  };
  const go = (i) => { setIdx(i); setInput(''); setShown(false); setScore(null); };

  return (
    <div className="space-y-3">
      <div className="calm-chip-strip" role="group">
        {data.map((v, i) => <button key={v.verse} type="button" aria-pressed={i === idx} onClick={() => go(i)} className={`min-h-11 min-w-11 rounded-full border px-3 font-body text-xs font-semibold ${i === idx ? 'border-calm-accent bg-calm-accent text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink'}`}>{v.verse}</button>)}
      </div>
      <div className="card-soft p-4">
        <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-calm-sage">{tx('Versículo', 'Verse')} {verse.verse}</p>
        <p className={`mt-2 font-display text-lg leading-relaxed text-calm-ink ${shown ? '' : 'select-none blur-md'}`} aria-hidden={!shown}>{verse.text}</p>
        <textarea value={input} onChange={(e) => { setInput(e.target.value); setScore(null); }} rows={4} placeholder={tx('Escríbelo de memoria…', 'Type it from memory…')} aria-label={tx('Tu respuesta', 'Your answer')} className="mt-3 w-full rounded-xl border border-calm-line bg-calm-paper p-3 font-body text-sm text-calm-ink" />
        {score !== null && <p role="status" className="mt-2 flex items-center gap-2 font-body text-sm font-semibold text-calm-ink"><Check className="h-4 w-4 text-calm-sage" /> {score}% {tx('correcto', 'correct')}</p>}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button type="button" onClick={check} disabled={!input.trim()} className="btn-primary px-3">{tx('Revisar', 'Check')}</button>
          <button type="button" onClick={() => setShown(!shown)} className="btn-secondary px-3"><Eye className="h-4 w-4" /> {tx('Ver', 'Show')}</button>
          <button type="button" onClick={() => go(idx)} className="btn-ghost px-3"><RotateCcw className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}