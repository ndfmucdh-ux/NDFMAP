import { Search, X } from "lucide-react";

export default function ClaseSearchBar({ value, onChange }) {
  return (
    <div className="relative min-w-0 flex-1">
      <Search size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
      <input value={value} onChange={e => onChange(e.target.value)} aria-label="Buscar clases" placeholder="Buscar clases..."
        className="min-h-11 w-full rounded-full border border-calm-line bg-calm-paper pl-10 pr-10 font-body text-sm text-calm-ink placeholder:text-calm-muted focus:border-[#D9B972] focus:outline-none" />
      {value && (
        <button type="button" aria-label="Borrar búsqueda" onClick={() => onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-calm-muted"><X size={16} /></button>
      )}
    </div>
  );
}