import { CheckCircle2, Users } from "lucide-react";
import useTx from "@/components/conectar/useTx";
import { CARD, PHOTO, SHADE } from "@/components/home/veritasCard";

const FALLBACK = "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=700&q=80";

/** Compact Veritas challenge card: black-and-white photo, gold details, whole card is the action. */
export default function RetoCard({ reto, progress, onJoin, onOpen }) {
  const tx = useTx();
  const done = progress?.status === "completado";
  const daysDone = progress?.completed_days?.length || 0;
  const pct = progress ? Math.round((daysDone / (reto.duration_days || 1)) * 100) : 0;
  const action = done ? tx("Ver recorrido", "View journey") : progress ? tx("Continuar", "Continue") : tx("Comenzar", "Start");

  return (
    <button type="button" onClick={progress ? onOpen : onJoin} className={`${CARD} flex min-h-[9.5rem] flex-col justify-end p-3 text-left`}>
      <img src={reto.cover_image_url || FALLBACK} alt="" loading="lazy" className={PHOTO} />
      <div className={SHADE} />
      <div className="relative">
        <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B972]">
          {reto.level ? `${reto.level} · ` : ""}{tx(`${reto.duration_days} días`, `${reto.duration_days} days`)}
        </p>
        <h3 className="mt-0.5 line-clamp-2 font-display text-base font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{reto.title}</h3>
        {progress && !done && (
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-[#D9B972]" style={{ width: `${pct}%` }} /></div>
        )}
        <p className="mt-1.5 flex items-center justify-between font-body text-[11px] text-[#D9B972]">
          <span className="flex items-center gap-1"><Users size={11} aria-hidden="true" /> {reto.participants_count || 0}</span>
          <span className="flex items-center gap-1 font-semibold">{done && <CheckCircle2 size={12} />}{action}</span>
        </p>
      </div>
    </button>
  );
}