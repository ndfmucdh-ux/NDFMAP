import { CheckCircle2 } from "lucide-react";
import { CARD, PHOTO, SHADE } from "@/components/home/veritasCard";

/** Compact Veritas learning-path card: black-and-white photo, gold details, whole card is the action. */
export default function RutaCard({ ruta, progress, onOpen, onCertificate }) {
  const total = ruta.steps?.length || 0;
  const doneCount = progress?.completed_steps?.length || 0;
  const pct = progress && total ? Math.round((doneCount / total) * 100) : 0;
  const completed = progress && total > 0 && doneCount === total;
  const action = completed ? "Certificado" : progress ? "Continuar" : "Comenzar";

  return (
    <button type="button" onClick={() => (completed ? onCertificate() : onOpen())} className={`${CARD} flex min-h-[9.5rem] flex-col justify-end p-3 text-left`}>
      <img src={ruta.image_url || "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=700&q=80"} alt="" loading="lazy" className={PHOTO} />
      <div className={SHADE} />
      <div className="relative">
        <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B972]">{ruta.level ? `${ruta.level} · ` : ""}{total} pasos</p>
        <h3 className="mt-0.5 line-clamp-2 font-display text-base font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{ruta.title}</h3>
        {progress && <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-[#D9B972]" style={{ width: `${pct}%` }} /></div>}
        <p className="mt-1.5 flex items-center justify-between font-body text-[11px] font-semibold text-[#D9B972]">
          <span>{progress ? `${doneCount}/${total}` : ""}</span>
          <span className="flex items-center gap-1">{completed && <CheckCircle2 size={12} />}{action}</span>
        </p>
      </div>
    </button>
  );
}