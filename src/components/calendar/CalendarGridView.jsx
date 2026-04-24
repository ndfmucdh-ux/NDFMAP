import { ChevronLeft, ChevronRight, Calendar, Plus, Edit, Trash2 } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, parseISO, isToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const ES_DAYS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const ES_WEEKDAYS_LONG = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "General": "from-slate-500 to-gray-600", "Breeze": "from-blue-500 to-indigo-500", "Iglesia": "from-teal-500 to-cyan-600" };

export default function CalendarGridView({ allEvents, currentDate, setCurrentDate, selectedDay, setSelectedDay, isAdmin, onSelectEvent, onEdit, onDelete, onAddEvent }) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);
  const monthLabel = `${ES_MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  const getEventsForDay = (day) => allEvents.filter(ev => { try { return ev.date.split('T')[0] === format(day, "yyyy-MM-dd"); } catch { return false; } });
  const dayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <div className="py-12 px-6 lg:px-20">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex items-center justify-between mb-8 bg-ndfm-surface rounded-2xl p-4 border border-white/8">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-3 rounded-xl bg-white/5 hover:bg-ndfm-gold/20 text-white/60 hover:text-ndfm-gold transition-all"><ChevronLeft size={20} /></button>
          <div className="text-center">
            <h2 className="font-serif font-black text-white text-[28px] capitalize">{monthLabel}</h2>
            <p className="font-sans text-[11px] text-white/40 mt-1">{allEvents.filter(ev => { try { const d = parseISO(ev.date); return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear(); } catch { return false; } }).length} eventos este mes</p>
          </div>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-3 rounded-xl bg-white/5 hover:bg-ndfm-gold/20 text-white/60 hover:text-ndfm-gold transition-all"><ChevronRight size={20} /></button>
        </div>

        <div className="grid grid-cols-7 mb-3">
          {ES_DAYS.map(d => <div key={d} className="text-center font-sans text-[11px] font-bold text-ndfm-gold/60 uppercase tracking-wider py-2">{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} className="min-h-[90px] lg:min-h-[110px]" />)}
          {days.map(day => {
            const dayEvts = getEventsForDay(day);
            const isSelected = selectedDay && isSameDay(day, selectedDay);
            const todayFlag = isToday(day);
            return (
              <button key={day.toISOString()} onClick={() => setSelectedDay(isSelected ? null : day)}
                className={`min-h-[90px] lg:min-h-[110px] rounded-xl p-2 flex flex-col items-start text-left transition-all duration-300 border relative overflow-hidden
                  ${isSelected ? "bg-ndfm-gold/15 border-ndfm-gold shadow-[0_0_30px_rgba(209,171,92,0.15)] scale-[1.03] z-10" :
                    todayFlag ? "bg-ndfm-gold/8 border-ndfm-gold/40" :
                    dayEvts.length > 0 ? "bg-ndfm-surface border-white/10 hover:border-ndfm-gold/30 hover:bg-white/5" : "bg-ndfm-surface/30 border-white/5 hover:bg-white/5"
                  }`}>
                <span className={`font-sans text-[13px] font-bold ${todayFlag ? "bg-ndfm-gold text-ndfm-dark w-7 h-7 rounded-full flex items-center justify-center" : isSelected ? "text-ndfm-gold" : "text-white/60"}`}>
                  {format(day, "d")}
                </span>
                <div className="w-full flex-1 flex flex-col gap-1 overflow-hidden mt-1">
                  {dayEvts.slice(0, 2).map((ev, idx) => (
                    <div key={idx} className={`w-full bg-gradient-to-r ${CAT_COLORS[ev.category] || CAT_COLORS.General} rounded-md px-1.5 py-0.5 text-[8px] lg:text-[9px] text-white font-sans font-bold truncate shadow-sm`}>
                      {ev.title}
                    </div>
                  ))}
                  {dayEvts.length > 2 && <span className="text-[8px] text-ndfm-gold font-bold">+{dayEvts.length - 2} más</span>}
                </div>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedDay && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="mt-8 bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.25)] rounded-[2rem] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-1">DETALLE DEL DÍA</p>
                  <h3 className="font-serif font-black text-white text-[24px] capitalize">
                    {ES_WEEKDAYS_LONG[selectedDay.getDay()]}, {selectedDay.getDate()} de {ES_MONTHS[selectedDay.getMonth()]}
                  </h3>
                </div>
                {isAdmin && (
                  <button onClick={() => onAddEvent(format(selectedDay, "yyyy-MM-dd"))} className="flex items-center gap-1.5 font-sans text-[12px] font-bold text-ndfm-dark bg-ndfm-gold px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                    <Plus size={14} /> Agregar Evento
                  </button>
                )}
              </div>
              {dayEvents.length === 0 ? (
                <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                  <Calendar size={32} className="text-white/15 mx-auto mb-3" />
                  <p className="font-serif text-white/40 text-[15px]">No hay eventos programados para este día.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {dayEvents.map(ev => (
                    <div key={ev.id} onClick={() => onSelectEvent(ev)} className="flex gap-5 items-start p-5 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-all border border-white/5 hover:border-ndfm-gold/20 group">
                      {(ev.image_url || ev.image) && (
                        <img src={ev.image_url || ev.image} alt="" loading="lazy" className="w-20 h-20 rounded-xl object-cover shrink-0 hidden sm:block" />
                      )}
                      <div className="flex-1">
                        <div className={`inline-flex bg-gradient-to-r ${CAT_COLORS[ev.category] || CAT_COLORS.General} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2`}>
                          {ev.category}
                        </div>
                        <h4 className="font-serif font-bold text-white text-[17px] mb-1 group-hover:text-ndfm-gold transition-colors">{ev.title}</h4>
                        <p className="font-sans text-[12px] text-white/50">{ev.time}{ev.location ? ` · ${ev.location}` : ""}</p>
                      </div>
                      {isAdmin && !ev.id.startsWith("s") && (
                        <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={(e) => { e.stopPropagation(); onEdit(ev); }} className="p-2 bg-white/10 rounded-lg text-white/50 hover:text-ndfm-gold"><Edit size={14}/></button>
                          <button onClick={(e) => { e.stopPropagation(); onDelete(ev.id); }} className="p-2 bg-red-500/10 rounded-lg text-red-400 hover:text-red-300"><Trash2 size={14}/></button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}