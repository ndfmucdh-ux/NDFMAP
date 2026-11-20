import { Loader2, X } from 'lucide-react';

/** Bottom sheet that shows the AI reflection for the chosen verse. */
export default function DiscoverReflection({ loading, data, title, onClose, tx }) {
  if (!loading && !data) return null;
  return (
    <div role="dialog" aria-label={title} className="calm-dialog fixed inset-x-3 bottom-24 z-40 max-h-[70vh] overflow-y-auto rounded-3xl border border-calm-line bg-calm-paper p-5 shadow-2xl lg:bottom-6 lg:left-auto lg:right-6 lg:w-[420px]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-cinzel text-lg font-semibold text-calm-ink">{data?.title || title}</h2>
        <button type="button" onClick={onClose} aria-label={tx('Cerrar', 'Close')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-calm-muted"><X className="h-5 w-5" /></button>
      </div>
      {loading ? (
        <p className="flex items-center gap-2 py-4 font-body text-sm text-calm-muted"><Loader2 className="h-4 w-4 animate-spin" /> {tx('Preparando tu reflexión…', 'Preparing your reflection…')}</p>
      ) : (
        <div className="space-y-3 font-body text-sm leading-relaxed text-calm-ink">
          <p>{data.reflection}</p>
          {data.application && <p className="rounded-2xl bg-calm-sand p-3"><strong>{tx('Hoy: ', 'Today: ')}</strong>{data.application}</p>}
          {data.prayer && <p className="border-t border-calm-line pt-3 font-display italic">{data.prayer}</p>}
        </div>
      )}
    </div>
  );
}