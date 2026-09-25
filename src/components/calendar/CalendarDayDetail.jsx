import { Calendar, Plus, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { ES_MONTHS, ES_WEEKDAYS_LONG, catDot } from "./calendarTheme";

export default function CalendarDayDetail({ day, events, isAdmin, onSelectEvent, onEdit, onDelete, onAddEvent }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className="mt-8 rounded-[1.75rem] border border-calm-line bg-calm-paper p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 font-body text-xs font-semibold uppercase tracking-[0.18em] text-calm-sage">Detalle del día</p>
          <h3 className="font-display text-3xl font-medium capitalize text-calm-ink">
            {ES_WEEKDAYS_LONG[day.getDay()]}, {day.getDate()} de {ES_MONTHS[day.getMonth()]}
          </h3>
        </div>
        {isAdmin && (
          <button onClick={() => onAddEvent(format(day, "yyyy-MM-dd"))} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-ink px-5 font-body text-sm font-semibold text-calm-paper hover:bg-calm-sage">
            <Plus size={15} /> Agregar evento
          </button>
        )}
      </div>
      {events.length === 0 ? (
        <div className="rounded-2xl border border-calm-line bg-calm-bg py-12 text-center">
          <Calendar size={30} className="mx-auto mb-3 text-calm-muted/50" />
          <p className="font-body text-sm text-calm-muted">No hay eventos programados para este día.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map(ev => (
            <div key={ev.id} onClick={() => onSelectEvent(ev)} className="group flex cursor-pointer items-start gap-5 rounded-2xl border border-calm-line bg-calm-bg p-4 transition-colors hover:border-calm-sage">
              {(ev.image_url || ev.image) && <img src={ev.image_url || ev.image} alt="" loading="lazy" className="hidden h-20 w-20 shrink-0 rounded-xl object-cover sm:block" />}
              <div className="min-w-0 flex-1">
                <p className="mb-1.5 inline-flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-wider text-calm-muted">
                  <span className={`h-2 w-2 rounded-full ${catDot(ev.category)}`} />{ev.category}
                </p>
                <h4 className="mb-1 font-heading text-lg text-calm-ink group-hover:text-calm-sage">{ev.title}</h4>
                <p className="font-body text-sm text-calm-muted">{ev.time}{ev.location ? ` · ${ev.location}` : ""}</p>
              </div>
              {isAdmin && !ev.id.startsWith("s") && (
                <div className="flex shrink-0 gap-2 lg:opacity-0 lg:group-hover:opacity-100">
                  <button onClick={(e) => { e.stopPropagation(); onEdit(ev); }} aria-label="Editar evento" className="rounded-lg border border-calm-line bg-calm-paper p-2 text-calm-muted hover:text-calm-sage"><Edit size={14} /></button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(ev.id); }} aria-label="Eliminar evento" className="rounded-lg border border-calm-line bg-calm-paper p-2 text-calm-muted hover:text-red-600"><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}