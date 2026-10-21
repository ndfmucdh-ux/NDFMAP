import { CheckCircle2, Circle, BookOpen } from "lucide-react";
import ConnectModal from "@/components/conectar/ConnectModal";
import useTx from "@/components/conectar/useTx";

/** Day-by-day journey. Days complete in order; every day stays readable. */
export default function RetoDaysModal({ reto, progress, onCompleteDay, onClose }) {
  const tx = useTx();
  const completed = progress?.completed_days || [];
  const nextDay = completed.length + 1;
  const tasks = Array.from({ length: reto.duration_days || 0 }, (_, i) => (reto.daily_tasks || []).find(t => t.day === i + 1) || { day: i + 1 });

  return (
    <ConnectModal title={reto.title} onClose={onClose} wide>
      <div className="px-6 py-5">
        <p className="mb-5 font-body text-sm text-calm-muted">{tx(`${completed.length} de ${reto.duration_days} días completados`, `${completed.length} of ${reto.duration_days} days completed`)}</p>
        <ol className="space-y-3">
          {tasks.map(task => {
            const done = completed.includes(task.day);
            const canComplete = progress?.status === "activo" && task.day === nextDay;
            return (
              <li key={task.day} className={`rounded-2xl border p-4 ${canComplete ? "border-calm-sage bg-calm-paper" : "border-calm-line bg-calm-bg"} ${!done && task.day > nextDay ? "opacity-70" : ""}`}>
                <div className="flex items-start gap-3">
                  {done ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-calm-sage" /> : <Circle size={20} className="mt-0.5 shrink-0 text-calm-line" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-xs font-semibold uppercase tracking-widest text-calm-sage">{tx("Día", "Day")} {task.day}</p>
                    <h4 className="mt-1 font-heading text-lg font-bold text-calm-ink">{task.title || tx("Tiempo con el Padre", "Time with the Father")}</h4>
                    {task.description && <p className="mt-1 font-body text-sm text-calm-muted">{task.description}</p>}
                    {task.bible_verse && <p className="mt-2 flex items-center gap-1.5 font-body text-sm italic text-calm-accent"><BookOpen size={13} aria-hidden="true" /> {task.bible_verse}</p>}
                    {task.action_points?.length > 0 && <ul className="mt-2 space-y-1">{task.action_points.map((ap, j) => <li key={j} className="font-body text-sm text-calm-ink">· {ap}</li>)}</ul>}
                    {canComplete && (
                      <button type="button" onClick={() => onCompleteDay(task.day)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-sage px-5 font-body text-sm font-semibold text-calm-paper hover:bg-calm-ink">
                        <CheckCircle2 size={15} /> {tx("Marcar día como completado", "Mark day complete")}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </ConnectModal>
  );
}