import { Clock, CheckCircle2, AlertTriangle, User, Send, Star, RotateCcw, GripVertical } from "lucide-react";

const PRIORITY_CFG = {
  baja: "bg-white/10 text-white/50",
  media: "bg-ndfm-gold/15 text-ndfm-gold",
  alta: "bg-orange-500/15 text-orange-400",
  urgente: "bg-red-500/15 text-red-400 animate-pulse",
};

const TYPE_LABELS = { tarea: "Tarea", examen: "Examen", quiz: "Quiz", trabajo: "Trabajo" };

export default function TaskKanbanCard({ task, isDragging, isLeader, onRefresh, onSubmit }) {
  const isOverdue = task.status === "pendiente" && task.due_date && task.due_date < new Date().toISOString().split("T")[0];

  return (
    <div
      className={`rounded-xl p-3 transition-shadow duration-150 cursor-grab active:cursor-grabbing select-none ${
        isDragging
          ? "bg-ndfm-surface border-2 border-ndfm-gold/50 shadow-[0_12px_40px_rgba(209,171,92,0.2)] scale-[1.03] rotate-[1deg]"
          : `bg-ndfm-surface border border-white/[0.08] hover:border-white/15 ${isOverdue ? "border-l-2 border-l-red-500/60" : ""}`
      }`}
    >
      {/* Priority + Type badges */}
      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        <span className={`px-2 py-0.5 rounded-full font-sans text-[8px] font-bold uppercase tracking-wider ${PRIORITY_CFG[task.priority]}`}>
          {task.priority}
        </span>
        <span className="px-2 py-0.5 rounded-full font-sans text-[8px] font-bold bg-white/5 text-white/30 uppercase tracking-wider">
          {TYPE_LABELS[task.type] || "Tarea"}
        </span>
        {isOverdue && <span className="px-2 py-0.5 rounded-full font-sans text-[8px] font-bold bg-red-500/20 text-red-400">Vencida</span>}
      </div>

      {/* Title */}
      <h4 className="font-sans font-bold text-white text-[13px] leading-tight mb-1.5 line-clamp-2">{task.title}</h4>

      {/* Description preview */}
      {task.description && <p className="font-sans text-[10px] text-white/35 line-clamp-2 mb-2">{task.description}</p>}

      {/* Meta row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-white/25 font-sans text-[9px] min-w-0">
          {task.assigned_name && (
            <span className="flex items-center gap-1 truncate max-w-[100px]"><User size={9} /> {task.assigned_name.split(" ")[0]}</span>
          )}
          {task.due_date && (
            <span className="flex items-center gap-1 shrink-0"><Clock size={9} /> {task.due_date.slice(5)}</span>
          )}
        </div>
        {/* Drag handle indicator */}
        <GripVertical size={12} className="text-white/10 shrink-0" />
      </div>

      {/* AI feedback badge */}
      {task.ai_grade && (
        <div className="mt-2 bg-ndfm-gold/5 border border-ndfm-gold/15 rounded-lg px-2 py-1">
          <p className="font-sans text-[8px] text-ndfm-gold font-bold">IA: {task.ai_grade}</p>
        </div>
      )}
    </div>
  );
}