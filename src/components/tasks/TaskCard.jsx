import { Clock, CheckCircle2, AlertTriangle, User, Send, Star, RotateCcw } from "lucide-react";
import { base44 } from "@/api/base44Client";

const STATUS_CFG = {
  pendiente: { label: "Pendiente", color: "bg-yellow-500/20 text-yellow-400", icon: Clock },
  en_progreso: { label: "En Progreso", color: "bg-blue-500/20 text-blue-400", icon: RotateCcw },
  completada: { label: "Completada", color: "bg-green-500/20 text-green-400", icon: CheckCircle2 },
  revisada: { label: "Revisada", color: "bg-emerald-500/20 text-emerald-300", icon: Star },
  rechazada: { label: "Rechazada", color: "bg-red-500/20 text-red-400", icon: AlertTriangle },
};

const PRIORITY_CFG = {
  baja: "bg-white/10 text-white/50",
  media: "bg-ndfm-gold/15 text-ndfm-gold",
  alta: "bg-orange-500/15 text-orange-400",
  urgente: "bg-red-500/15 text-red-400",
};

const TYPE_LABELS = { tarea: "Tarea", examen: "Examen", quiz: "Quiz", trabajo: "Trabajo" };

export default function TaskCard({ task, isLeader, onRefresh, onSubmit }) {
  const st = STATUS_CFG[task.status] || STATUS_CFG.pendiente;
  const StIcon = st.icon;
  const isOverdue = task.status === "pendiente" && task.due_date && task.due_date < new Date().toISOString().split("T")[0];

  const handleMarkComplete = async () => {
    await base44.entities.EventoTarea.update(task.id, {
      status: "completada",
      completed_at: new Date().toISOString(),
    });
    onRefresh();
  };

  return (
    <div className={`bg-ndfm-surface border rounded-2xl p-4 transition-all ${isOverdue ? "border-red-500/30" : "border-white/8 hover:border-ndfm-gold/20"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-sans text-[9px] font-bold ${st.color}`}>
              <StIcon size={10} /> {st.label}
            </span>
            <span className={`px-2 py-0.5 rounded-full font-sans text-[9px] font-bold ${PRIORITY_CFG[task.priority]}`}>
              {task.priority}
            </span>
            <span className="px-2 py-0.5 rounded-full font-sans text-[9px] font-bold bg-white/5 text-white/40">
              {TYPE_LABELS[task.type] || "Tarea"}
            </span>
            {isOverdue && <span className="px-2 py-0.5 rounded-full font-sans text-[9px] font-bold bg-red-500/20 text-red-400">Vencida</span>}
          </div>
          <h4 className="font-sans font-bold text-white text-[14px] mb-1">{task.title}</h4>
          {task.description && <p className="font-sans text-[12px] text-white/50 line-clamp-2 mb-2">{task.description}</p>}
          <div className="flex flex-wrap gap-3 text-white/35 font-sans text-[10px]">
            {task.assigned_name && <span className="flex items-center gap-1"><User size={10} /> {task.assigned_name}</span>}
            {task.due_date && <span className="flex items-center gap-1"><Clock size={10} /> {task.due_date}</span>}
          </div>
          {task.ai_feedback && (
            <div className="mt-2 bg-ndfm-gold/5 border border-ndfm-gold/15 rounded-xl px-3 py-2">
              <p className="font-sans text-[9px] text-ndfm-gold font-bold mb-0.5">IA: {task.ai_grade}</p>
              <p className="font-sans text-[11px] text-white/60">{task.ai_feedback}</p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5 shrink-0">
          {(task.status === "pendiente" || task.status === "en_progreso") && !isLeader && (
            <>
              <button onClick={handleMarkComplete}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-500/15 text-green-400 font-sans text-[10px] font-bold hover:bg-green-500/25 transition-colors">
                <CheckCircle2 size={12} /> Completar
              </button>
              {(task.type === "examen" || task.type === "quiz" || task.type === "trabajo") && (
                <button onClick={onSubmit}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-ndfm-gold/15 text-ndfm-gold font-sans text-[10px] font-bold hover:bg-ndfm-gold/25 transition-colors">
                  <Send size={12} /> Entregar
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}