import { Loader2 } from 'lucide-react';

/** Shows the AI study of a passage: overview, key points, cross references and questions. */
export default function StudyResult({ loading, data, tx }) {
  if (loading) return <p role="status" className="flex items-center gap-2 py-6 font-body text-sm text-calm-muted"><Loader2 className="h-4 w-4 animate-spin" /> {tx('Preparando tu estudio…', 'Preparing your study…')}</p>;
  if (!data) return null;
  const list = 'list-disc space-y-1 pl-5';
  return (
    <div className="space-y-4 font-body text-sm leading-relaxed text-calm-ink">
      <section className="card-soft p-4"><h2 className="font-cinzel text-base">{tx('Resumen', 'Overview')}</h2><p className="mt-2">{data.overview}</p></section>
      {data.key_points?.length > 0 && <section className="card-soft p-4"><h2 className="font-cinzel text-base">{tx('Puntos clave', 'Key points')}</h2><ul className={`mt-2 ${list}`}>{data.key_points.map((p) => <li key={p}>{p}</li>)}</ul></section>}
      {data.cross_references?.length > 0 && <section className="card-soft p-4"><h2 className="font-cinzel text-base">{tx('Referencias cruzadas', 'Cross references')}</h2><ul className={`mt-2 ${list}`}>{data.cross_references.map((p) => <li key={p}>{p}</li>)}</ul></section>}
      {data.questions?.length > 0 && <section className="card-soft p-4"><h2 className="font-cinzel text-base">{tx('Preguntas para reflexionar', 'Questions to reflect on')}</h2><ul className={`mt-2 ${list}`}>{data.questions.map((p) => <li key={p}>{p}</li>)}</ul></section>}
    </div>
  );
}