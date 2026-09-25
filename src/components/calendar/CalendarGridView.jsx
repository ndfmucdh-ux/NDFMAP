import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, parseISO, isToday } from "date-fns";
import { AnimatePresence } from "framer-motion";
import CalendarDayDetail from "./CalendarDayDetail";
import { ES_MONTHS, ES_DAYS, catDot } from "./calendarTheme";

export default function CalendarGridView({ allEvents, currentDate, setCurrentDate, selectedDay, setSelectedDay, isAdmin, onSelectEvent, onEdit, onDelete, onAddEvent }) {
  const monthStart = startOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(currentDate) });
  const startPad = getDay(monthStart);
  const monthLabel = `${ES_MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  const getEventsForDay = (day) => allEvents.filter(ev => { try { return ev.date.split('T')[0] === format(day, "yyyy-MM-dd"); } catch { return false; } });
  const monthCount = allEvents.filter(ev => { try { const d = parseISO(ev.date); return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear(); } catch { return false; } }).length;
  const navBtn = "flex h-11 w-11 items-center justify-center rounded-full border border-calm-line bg-calm-paper text-calm-muted transition-colors hover:border-calm-sage hover:text-calm-ink";

  return (
    <div className="px-4 py-10 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between border-b border-calm-line pb-6">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} aria-label="Mes anterior" className={navBtn}><ChevronLeft size={18} /></button>
          <div className="text-center">
            <h2 className="font-display text-4xl font-medium capitalize text-calm-ink">{monthLabel}</h2>
            <p className="mt-1 font-body text-sm text-calm-muted">{monthCount} eventos este mes</p>
          </div>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} aria-label="Mes siguiente" className={navBtn}><ChevronRight size={18} /></button>
        </div>

        <div className="mb-2 grid grid-cols-7">
          {ES_DAYS.map(d => <div key={d} className="py-2 text-center font-body text-[11px] font-semibold uppercase tracking-wider text-calm-muted">{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} className="min-h-[84px] lg:min-h-[108px]" />)}
          {days.map(day => {
            const dayEvts = getEventsForDay(day);
            const isSelected = selectedDay && isSameDay(day, selectedDay);
            const todayFlag = isToday(day);
            return (
              <button key={day.toISOString()} onClick={() => setSelectedDay(isSelected ? null : day)} aria-pressed={!!isSelected}
                aria-label={`${format(day, "d")} ${ES_MONTHS[day.getMonth()]}, ${dayEvts.length} eventos`}
                className={`relative flex min-h-[84px] flex-col items-start overflow-hidden rounded-xl border p-2 text-left transition-colors lg:min-h-[108px]
                  ${isSelected ? "border-calm-sage bg-calm-sand" : dayEvts.length > 0 ? "border-calm-line bg-calm-paper hover:border-calm-sage" : "border-calm-line/60 bg-calm-paper/50 hover:bg-calm-paper"}`}>
                <span className={`font-body text-[13px] font-semibold ${todayFlag ? "flex h-7 w-7 items-center justify-center rounded-full bg-calm-ink text-calm-paper" : "text-calm-ink"}`}>
                  {format(day, "d")}
                </span>
                <div className="mt-1 flex w-full flex-1 flex-col gap-1 overflow-hidden">
                  {dayEvts.slice(0, 2).map((ev, idx) => (
                    <div key={idx} className="flex w-full items-center gap-1 truncate font-body text-[9px] font-medium text-calm-ink lg:text-[11px]">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${catDot(ev.category)}`} />
                      <span className="truncate">{ev.title}</span>
                    </div>
                  ))}
                  {dayEvts.length > 2 && <span className="font-body text-[9px] font-semibold text-calm-sage lg:text-[10px]">+{dayEvts.length - 2} más</span>}
                </div>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedDay && (
            <CalendarDayDetail day={selectedDay} events={getEventsForDay(selectedDay)} isAdmin={isAdmin}
              onSelectEvent={onSelectEvent} onEdit={onEdit} onDelete={onDelete} onAddEvent={onAddEvent} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}