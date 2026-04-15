import { CheckCircle2, Circle, Trophy } from "lucide-react";

export default function ClaseProgressBar({ total, completed }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 mb-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-ndfm-gold" />
          <span className="font-sans font-bold text-white/80 text-[13px]">Tu Progreso</span>
        </div>
        <span className="font-sans font-bold text-ndfm-gold text-[14px]">{completed}/{total} clases</span>
      </div>
      <div className="w-full h-2.5 bg-white/8 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-ndfm-gold to-ndfm-gold-light rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="font-sans text-[11px] text-white/30">{pct}% completado</span>
        {pct === 100 && (
          <span className="font-sans text-[11px] font-bold text-ndfm-gold flex items-center gap-1">
            <CheckCircle2 size={12} /> ¡Programa completo!
          </span>
        )}
      </div>
    </div>
  );
}