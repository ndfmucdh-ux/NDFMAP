import { Clock, ChevronRight } from "lucide-react";
import { CARD, PHOTO, SHADE } from "@/components/home/veritasCard";

/** Featured plans as home-style photo cards (stacked, no side scrolling). */
export default function PlanFeaturedStrip({ plans, progressFor, onOpen, title, daysLabel }) {
  if (!plans.length) return null;
  return (
    <section className="mb-6">
      <h2 className="metal-title mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.2em]">{title}</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {plans.map(plan => {
          const prog = progressFor(plan.id);
          const pct = prog ? Math.round((prog.completed_days.length / plan.duration_days) * 100) : 0;
          return (
            <button key={plan.id} type="button" onClick={() => onOpen(plan.id)} className={`${CARD} flex min-h-[8rem] flex-col justify-end p-3 text-left`}>
              <img src={plan.image_url} alt="" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80"; }} className={PHOTO} />
              <div className={SHADE} />
              <div className="relative">
                <h3 className="font-display text-base font-medium normal-case leading-tight tracking-normal text-[#FAF5EB] line-clamp-2">{plan.title}</h3>
                <p className="mt-1 flex items-center justify-between font-body text-[11px] text-[#D9B972]"><span className="flex items-center gap-1"><Clock size={11} aria-hidden="true" /> {daysLabel(plan.duration_days)}</span><ChevronRight size={14} /></p>
                {prog && <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-[#D9B972]" style={{ width: `${pct}%` }} /></div>}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}