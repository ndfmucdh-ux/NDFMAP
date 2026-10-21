import { ChevronRight } from 'lucide-react';
import DevocionalCard from '@/components/DevocionalCard';

/** One swipeable row per topic, newest first, so the "Todos" view never becomes an endless list. */
export default function DevocionalTopicRows({ groups, catLabel, onOpen, onSeeAll, isAdmin, onEdit, onDelete, lang }) {
  return (
    <div className="space-y-10">
      {Object.entries(groups).map(([cat, items]) => (
        <section key={cat} aria-label={catLabel(cat)}>
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl text-calm-ink">{catLabel(cat)} <span className="font-body text-xs text-calm-muted">· {items.length}</span></h2>
            <button onClick={() => onSeeAll(cat)} className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-calm-sage">
              {lang === 'en' ? 'See all' : 'Ver todos'} <ChevronRight size={14} />
            </button>
          </div>
          <div className="calm-chip-strip !gap-4 pb-2">
            {items.slice(0, 8).map(d => (
              <div key={d.id} className="w-[78vw] max-w-[300px] whitespace-normal">
                <DevocionalCard d={d} isOpen={false} onToggle={() => onOpen(d.id)} isAdmin={isAdmin} onEdit={onEdit} onDelete={onDelete} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}