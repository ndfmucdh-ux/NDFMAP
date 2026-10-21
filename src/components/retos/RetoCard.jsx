import { CheckCircle2, Flame, Users } from "lucide-react";
import useTx from "@/components/conectar/useTx";

const FALLBACK = "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=700&q=80";

/** One challenge: cover, title, length and the join / continue action. */
export default function RetoCard({ reto, progress, onJoin, onOpen }) {
  const tx = useTx();
  const done = progress?.status === "completado";
  const daysDone = progress?.completed_days?.length || 0;
  const pct = progress ? Math.round((daysDone / (reto.duration_days || 1)) * 100) : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-calm-line bg-calm-paper transition-colors hover:border-calm-sage">
      <div className="reading-photo-header relative h-44 overflow-hidden">
        <img src={reto.cover_image_url || FALLBACK} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-calm-paper/90 px-3 py-1 font-body text-xs font-semibold text-calm-ink">{tx(`${reto.duration_days} días`, `${reto.duration_days} days`)}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {reto.level && <p className="font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{reto.level}</p>}
        <h3 className="mt-1 line-clamp-2 font-heading text-xl font-bold leading-snug text-calm-ink">{reto.title}</h3>
        <p className="mt-2 line-clamp-3 font-body text-sm text-calm-muted">{reto.description}</p>
        {progress && !done && (
          <div className="mt-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-calm-sand"><div className="h-full rounded-full bg-calm-sage" style={{ width: `${pct}%` }} /></div>
            <p className="mt-1.5 font-body text-xs text-calm-muted">{tx(`Día ${daysDone} de ${reto.duration_days}`, `Day ${daysDone} of ${reto.duration_days}`)}</p>
          </div>
        )}
        <div className="mt-auto flex items-center gap-3 pt-4">
          <span className="flex items-center gap-1 font-body text-xs text-calm-muted"><Users size={13} aria-hidden="true" /> {reto.participants_count || 0}</span>
          <button type="button" onClick={progress ? onOpen : onJoin} className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-sage px-5 font-body text-sm font-semibold text-calm-paper hover:bg-calm-ink">
            {done ? <><CheckCircle2 size={15} /> {tx("Ver recorrido", "View journey")}</> : progress ? tx("Continuar", "Continue") : <><Flame size={15} /> {tx("Comenzar", "Start")}</>}
          </button>
        </div>
      </div>
    </article>
  );
}