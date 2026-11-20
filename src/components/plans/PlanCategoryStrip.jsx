import { Edit } from "lucide-react";
import { CARD, PHOTO, SHADE } from "@/components/home/veritasCard";

/** Topic tiles as a compact home-style grid. tiles: [{ cat, label, img, count }] */
export default function PlanCategoryStrip({ tiles, onPick, onEdit, countLabel, title }) {
  if (!tiles.length) return null;
  return (
    <section className="mb-6">
      <h2 className="metal-title mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.2em]">{title}</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(t => (
          <div key={t.cat} className={`${CARD} h-[88px]`}>
            <img src={t.img} alt="" className={PHOTO} />
            <div className={SHADE} />
            <button type="button" onClick={() => onPick(t.cat)} className="absolute inset-0 flex flex-col justify-end p-3 text-left !whitespace-normal">
              <span className="font-display text-base font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{t.label}</span>
              <span className="font-body text-[11px] text-[#D9B972]">{countLabel(t.count)}</span>
            </button>
            {onEdit && (
              <button type="button" aria-label="Editar imagen" onClick={() => onEdit(t.cat)}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-[#D9B972] opacity-0 focus:opacity-100 hover:opacity-100">
                <Edit size={11} />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}