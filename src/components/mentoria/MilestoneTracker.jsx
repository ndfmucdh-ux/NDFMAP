import { CheckCircle2, Circle } from "lucide-react";

export default function MilestoneTracker({ milestones, onToggle }) {
  const completed = milestones.filter(m => m.completed).length;
  const total = milestones.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="font-sans text-[12px] font-bold text-white/50">{completed} de {total} hitos</p>
          <div className="h-2.5 w-40 bg-black/30 rounded-full mt-1.5 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-400 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span className="font-serif font-black text-ndfm-gold text-[28px]">{pct}%</span>
      </div>

      {/* Milestones */}
      <div className="space-y-2">
        {milestones.map((m, i) => (
          <button key={i} onClick={() => onToggle(i)}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${m.completed ? 'bg-green-500/8 border-green-500/20' : 'bg-white/3 border-white/8 hover:border-ndfm-gold/30'}`}>
            {m.completed ? (
              <CheckCircle2 size={20} className="text-green-400 shrink-0" />
            ) : (
              <Circle size={20} className="text-white/20 shrink-0" />
            )}
            <div className="flex-1">
              <p className={`font-sans text-[13px] font-medium ${m.completed ? 'text-green-400/70 line-through' : 'text-white/70'}`}>{m.title}</p>
              {m.completed && m.completed_date && (
                <p className="font-sans text-[10px] text-green-400/40 mt-0.5">{new Date(m.completed_date).toLocaleDateString()}</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}