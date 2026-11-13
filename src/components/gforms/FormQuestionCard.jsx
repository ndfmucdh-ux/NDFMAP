export default function FormQuestionCard({ q, total }) {
  return (
    <div className="rounded-2xl border border-calm-line bg-calm-paper p-5">
      <h4 className="font-body text-sm font-semibold text-calm-ink">{q.title}</h4>
      {q.kind === 'choice' && (
        <ul className="mt-3 space-y-2.5">
          {q.counts.map((c) => {
            const pct = total ? Math.round((c.count / total) * 100) : 0;
            return (
              <li key={c.label}>
                <div className="flex justify-between gap-3 font-body text-xs text-calm-muted"><span className="line-clamp-2">{c.label}</span><span className="shrink-0 font-semibold text-calm-ink">{c.count} · {pct}%</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-calm-sand"><div className="h-full rounded-full bg-calm-sage" style={{ width: `${pct}%` }} /></div>
              </li>
            );
          })}
        </ul>
      )}
      {q.kind === 'scale' && (
        <p className="mt-2 font-heading text-2xl">{q.average ?? '—'}<span className="ml-2 font-body text-xs text-calm-muted">promedio · {q.count} respuestas</span></p>
      )}
      {q.kind === 'text' && (
        <>
          <p className="mt-1 font-body text-xs text-calm-muted">{q.count} respuestas · más recientes</p>
          <ul className="mt-2 space-y-1.5">
            {q.recent.map((r, i) => <li key={i} className="rounded-lg bg-calm-bg px-3 py-2 font-body text-sm text-calm-ink">{r}</li>)}
            {!q.recent.length && <li className="font-body text-sm text-calm-muted">Sin respuestas</li>}
          </ul>
        </>
      )}
    </div>
  );
}