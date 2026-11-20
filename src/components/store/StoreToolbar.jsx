import { Search } from "lucide-react";
import SelectionSheet from "@/components/ui/SelectionSheet";

/** One compact row: search plus a category picker. */
export default function StoreToolbar({ search, onSearch, category, onCategory, categories }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <Search size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
        <input value={search} onChange={e => onSearch(e.target.value)} aria-label="Buscar productos" placeholder="Buscar productos..."
          className="min-h-11 w-full rounded-full border border-calm-line bg-calm-paper pl-10 pr-4 text-sm text-calm-ink placeholder:text-calm-muted focus:border-[#D9B972] focus:outline-none" />
      </div>
      <SelectionSheet label="Categoría" value={category} onChange={onCategory} className="shrink-0"
        options={categories.map(c => ({ value: c.key, label: c.label }))}
        triggerClassName={`max-w-[9.5rem] rounded-full border px-4 text-xs font-semibold ${category === 'all' ? 'border-calm-line bg-calm-paper text-calm-ink' : 'border-[#D9B972] bg-[#D9B972] text-[#1c1a18]'}`} />
    </div>
  );
}