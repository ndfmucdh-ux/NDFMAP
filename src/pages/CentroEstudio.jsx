import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import useTx from '@/components/conectar/useTx';
import { useLanguage } from '@/context/LanguageContext';
import { BIBLE_BOOKS, getTranslatedBookName } from '@/lib/veritasBibleData';
import StudyPassagePicker from '@/components/study/StudyPassagePicker';
import StudyResult from '@/components/study/StudyResult';

import StudySplitView from '@/components/study/StudySplitView';
import StudyMemorize from '@/components/study/StudyMemorize';
import StudyFlashcards from '@/components/study/StudyFlashcards';

const TABS = [['analisis', 'Análisis', 'Analysis'], ['lado', 'Lado a lado', 'Side by side'], ['memorizar', 'Memorizar', 'Memorize'], ['tarjetas', 'Tarjetas', 'Flashcards']];
const DEPTHS = [['overview', 'Resumen', 'Overview'], ['deep', 'A fondo', 'In depth']];

/** Study a chapter: pick a passage and get an AI study, then jump into the reader. */
export default function CentroEstudio() {
  const tx = useTx();
  const { lang } = useLanguage();
  const q = new URLSearchParams(window.location.search);
  const [book, setBook] = useState(BIBLE_BOOKS.find((b) => String(b.num) === q.get('book'))?.name || q.get('book') || 'John');
  const [chapter, setChapter] = useState(Number(q.get('chapter')) || 1);
  const [tab, setTab] = useState(q.get('tab') || 'analisis');
  const [depth, setDepth] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const bookNum = BIBLE_BOOKS.find((b) => b.name === book)?.num || 1;

  const study = async () => {
    setLoading(true);
    setData(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Create a ${depth === 'deep' ? 'detailed' : 'brief'} Bible study of ${book} ${chapter} in ${lang === 'en' ? 'English' : 'Spanish'}. Give an overview (${depth === 'deep' ? '150' : '70'} words), ${depth === 'deep' ? '6' : '3'} key points, 4 cross references (reference only) and 3 reflection questions. Stay faithful to the text.`,
        response_json_schema: { type: 'object', properties: { overview: { type: 'string' }, key_points: { type: 'array', items: { type: 'string' } }, cross_references: { type: 'array', items: { type: 'string' } }, questions: { type: 'array', items: { type: 'string' } } } },
      });
      setData(res);
    } catch {
      toast.error(tx('No se pudo preparar el estudio', 'Could not prepare the study'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-calm-bg px-4 pb-28 pt-6">
      <div className="mx-auto max-w-2xl space-y-4">
        <header>
          <h1 className="font-display text-4xl text-calm-ink">{tx('Centro de estudio', 'Study center')}</h1>
          <p className="mt-1 font-body text-sm text-calm-muted">{tx('Elige un pasaje y estúdialo con resumen, referencias y preguntas.', 'Pick a passage and study it with an overview, references and questions.')}</p>
        </header>
        <StudyPassagePicker book={book} chapter={chapter} lang={lang} onChange={(b, c) => { setBook(b); setChapter(c); setData(null); }} />
        <div role="tablist" className="calm-chip-strip">
          {TABS.map(([id, es, en]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-11 rounded-full border px-4 font-body text-xs font-semibold ${tab === id ? 'border-calm-accent bg-calm-accent text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink'}`}>{tx(es, en)}</button>)}
        </div>
        {tab === 'analisis' && <>
          <div role="group" className="calm-chip-strip">
            {DEPTHS.map(([id, es, en]) => (
              <button key={id} type="button" aria-pressed={depth === id} onClick={() => setDepth(id)} className={`min-h-11 rounded-full border px-4 font-body text-xs font-semibold ${depth === id ? 'border-calm-accent bg-calm-accent text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink'}`}>{tx(es, en)}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={study} disabled={loading} className="btn-primary"><Sparkles className="h-4 w-4" /> {tx('Estudiar', 'Study')}</button>
            <Link to={`/biblia?book=${bookNum}&chapter=${chapter}`} className="btn-secondary"><BookOpen className="h-4 w-4" /> {tx('Leer', 'Read')} {getTranslatedBookName(book, lang)} {chapter}</Link>
          </div>
          <StudyResult loading={loading} data={data} tx={tx} />
        </>}
        {tab === 'lado' && <StudySplitView bookNum={bookNum} chapter={chapter} />}
        {tab === 'memorizar' && <StudyMemorize bookNum={bookNum} chapter={chapter} tx={tx} />}
        {tab === 'tarjetas' && <StudyFlashcards tx={tx} />}
      </div>
    </div>
  );
}