import { Loader2 } from 'lucide-react';

/** Selectable list of connected items (forms, courses, pages); a swipe row on mobile, a column on desktop. */
export default function SourceList({ items, selected, onSelect, loading, error, emptyText, icon: Icon }) {
  if (loading) return <Loader2 className="animate-spin text-calm-sage" aria-label="Cargando" />;
  if (error) return <p className="font-body text-sm text-red-700">No se pudo cargar la lista.</p>;
  if (!items.length) return <p className="font-body text-sm text-calm-muted">{emptyText}</p>;
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
      {items.map((it) => (
        <button key={it.id} type="button" onClick={() => onSelect(it.id)} aria-pressed={selected === it.id}
          className={`flex min-h-11 max-w-[16rem] shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left font-body text-sm font-semibold transition-colors lg:max-w-none ${selected === it.id ? 'border-calm-sage bg-calm-sage text-calm-paper' : 'border-calm-line bg-calm-paper text-calm-ink hover:border-calm-sage'}`}>
          {it.image ? <img src={it.image} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" /> : Icon && <Icon size={15} className="shrink-0" />}
          <span className="min-w-0"><span className="line-clamp-2">{it.label}</span>{it.sub && <span className="block text-xs font-normal opacity-75">{it.sub}</span>}</span>
        </button>
      ))}
    </div>
  );
}