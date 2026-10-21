import { Edit } from "lucide-react";

/** Swipeable row of photo category tiles. tiles: [{ cat, label, img, count }] */
export default function PlanCategoryStrip({ tiles, onPick, onEdit, countLabel, title }) {
  if (!tiles.length) return null;
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{title}</h2>
      <div className="calm-chip-strip !gap-3">
        {tiles.map(t => (
          <div key={t.cat} className="reading-photo-header group relative h-[112px] w-[150px] overflow-hidden rounded-2xl border border-calm-line">
            <img src={t.img} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <button type="button" onClick={() => onPick(t.cat)} className="absolute inset-0 flex flex-col justify-end p-3 text-left !whitespace-normal">
              <span className="font-heading text-sm font-bold leading-tight text-white">{t.label}</span>
              <span className="font-body text-[11px] text-white/70">{countLabel(t.count)}</span>
            </button>
            {onEdit && (
              <button type="button" aria-label="Editar imagen" onClick={() => onEdit(t.cat)}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-calm-paper/90 text-calm-ink">
                <Edit size={11} />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}