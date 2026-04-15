import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const DAYS = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];

export default function MiniCalendarPicker({ value, onChange, label = "Fecha" }) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const selectDate = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    const formatted = `${day} ${MONTHS[viewMonth]} ${viewYear}`;
    onChange(formatted);
    setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white hover:border-white/25 transition-colors text-left"
      >
        <span className={value ? "text-white" : "text-white/40"}>{value || label}</span>
        <Calendar size={16} className="text-ndfm-gold shrink-0" />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-top-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <button type="button" onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 transition-colors">
              <ChevronLeft size={16} />
            </button>
            <span className="font-sans font-bold text-[13px] text-white">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button type="button" onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center font-sans text-[9px] font-bold text-white/30 uppercase">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isToday = day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDate(day)}
                  className={`aspect-square flex items-center justify-center rounded-lg font-sans text-[12px] font-bold transition-all ${
                    isToday
                      ? "bg-ndfm-gold text-ndfm-dark shadow"
                      : "text-white/70 hover:bg-ndfm-gold/20 hover:text-ndfm-gold"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}