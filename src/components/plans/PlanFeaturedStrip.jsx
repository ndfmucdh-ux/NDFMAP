import { Clock } from "lucide-react";

/** Swipeable row of featured plans with photo covers. */
export default function PlanFeaturedStrip({ plans, progressFor, onOpen, title, daysLabel }) {
  if (!plans.length) return null;
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{title}</h2>
      <div className="calm-chip-strip !gap-3">
        {plans.map(plan => {
          const prog = progressFor(plan.id);
          const pct = prog ? Math.round((prog.completed_days.length / plan.duration_days) * 100) : 0;
          return (
            <button key={plan.id} type="button" onClick={() => onOpen(plan.id)}
              className="reading-photo-header relative h-[200px] w-[260px] overflow-hidden rounded-3xl border border-calm-line text-left !whitespace-normal">
              <img src={plan.image_url} alt="" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80"; }} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-heading text-lg font-bold leading-tight text-white line-clamp-2">{plan.title}</h3>
                <p className="mt-1 flex items-center gap-1 font-body text-xs text-white/75"><Clock size={11} aria-hidden="true" /> {daysLabel(plan.duration_days)}</p>
                {prog && <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} /></div>}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}