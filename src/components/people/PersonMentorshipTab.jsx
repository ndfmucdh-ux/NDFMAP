import { BookOpen, Calendar, CheckCircle2, Clock, Target } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function PersonMentorshipTab({ mentorships, sessions }) {
  if ((!mentorships || mentorships.length === 0) && (!sessions || sessions.length === 0)) {
    return <p className="text-white/30 font-sans text-[12px] text-center py-8">Sin procesos de mentoría</p>;
  }

  const STATUS_COLORS = { pendiente: "text-yellow-400", activa: "text-blue-400", completada: "text-green-400" };

  return (
    <div className="space-y-4">
      {mentorships?.map((m, i) => (
        <div key={i} className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-blue-400" />
              <span className="font-sans text-[13px] font-bold text-white">{m.area}</span>
            </div>
            <span className={`font-sans text-[10px] font-bold uppercase ${STATUS_COLORS[m.status] || "text-white/40"}`}>{m.status}</span>
          </div>
          {m.mentor_name && <p className="font-sans text-[11px] text-white/40">Mentor: <span className="text-ndfm-gold">{m.mentor_name}</span></p>}
          {m.goals && <p className="font-sans text-[11px] text-white/50 italic">"{m.goals}"</p>}

          {/* Progress */}
          {m.progress_percent > 0 && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-sans text-[9px] text-white/30">Progreso</span>
                <span className="font-sans text-[10px] text-ndfm-gold font-bold">{m.progress_percent}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-ndfm-gold rounded-full transition-all" style={{ width: `${m.progress_percent}%` }} />
              </div>
            </div>
          )}

          {/* Milestones */}
          {m.milestones?.length > 0 && (
            <div className="space-y-1.5">
              {m.milestones.map((ms, j) => (
                <div key={j} className="flex items-center gap-2">
                  {ms.completed ? <CheckCircle2 size={12} className="text-green-400" /> : <Clock size={12} className="text-white/20" />}
                  <span className={`font-sans text-[11px] ${ms.completed ? "text-white/60 line-through" : "text-white/50"}`}>{ms.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Sessions */}
      {sessions?.length > 0 && (
        <div>
          <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Sesiones ({sessions.length})</p>
          {sessions.slice(0, 10).map((s, i) => (
            <div key={i} className="flex items-start gap-2 py-2 border-b border-white/5 last:border-0">
              <Calendar size={12} className="text-white/20 mt-0.5 shrink-0" />
              <div>
                <p className="font-sans text-[11px] text-white/60">{s.date ? format(new Date(s.date), "d MMM yyyy", { locale: es }) : "—"} · {s.duration_minutes || 60} min</p>
                {s.topics && <p className="font-sans text-[10px] text-white/40">{s.topics}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}