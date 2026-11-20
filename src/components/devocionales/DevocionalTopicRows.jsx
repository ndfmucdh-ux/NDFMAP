import { ChevronRight } from 'lucide-react';
import DevocionalCard from '@/components/DevocionalCard';

/** One compact stacked group per topic (no side scrolling), newest first. */
export default function DevocionalTopicRows({ groups, catLabel, onOpen, onSeeAll, isAdmin, onEdit, onDelete, lang }) {
  return (
    <div className="space-y-6">
      {Object.entries(groups).map(([cat, items]) => (
        <section key={cat} aria-label={catLabel(cat)}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="metal-title font-body text-[11px] font-semibold uppercase tracking-[0.2em]">{catLabel(cat)} · {items.length}</h2>
            <button onClick={() => onSeeAll(cat)} className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#D9B972]">
              {lang === 'en' ? 'See all' : 'Ver todos'} <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {items.slice(0, 3).map(d => (
              <DevocionalCard key={d.id} d={d} isOpen={false} onToggle={() => onOpen(d.id)} isAdmin={isAdmin} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}