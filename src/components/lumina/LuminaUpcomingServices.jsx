import { useNavigate } from "react-router-dom";
import { ChevronRight, Clock, User, Music, BookOpen, Plus } from "lucide-react";
import { format, differenceInHours, differenceInDays } from "date-fns";

function TimeUntil({ dateStr, timeStr }) {
  const target = new Date(`${dateStr}T12:00:00`);
  const now = new Date();
  const hours = differenceInHours(target, now);
  const days = differenceInDays(target, now);
  if (days < 0) return null;
  if (days === 0) return <span className="text-emerald-400 text-[10px] font-bold font-sans bg-emerald-500/10 px-2 py-0.5 rounded-full">Hoy</span>;
  if (days === 1) return <span className="text-amber-400 text-[10px] font-bold font-sans bg-amber-500/10 px-2 py-0.5 rounded-full">Mañana</span>;
  if (days <= 7) return <span className="text-sky-400 text-[10px] font-bold font-sans bg-sky-500/10 px-2 py-0.5 rounded-full">{days} días</span>;
  return null;
}

const STATUS_DOT = { borrador: "bg-white/30", planificado: "bg-blue-500", confirmado: "bg-green-500", completado: "bg-white/20", cancelado: "bg-red-500" };

export default function LuminaUpcomingServices({ services, onSelect, onNew }) {
  const navigate = useNavigate();
  const upcoming = services
    .filter(s => s.date >= format(new Date(), "yyyy-MM-dd") && s.status !== "cancelado")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between p-4 pb-3 border-b border-white/6">
        <div>
          <h3 className="font-serif font-bold text-white text-[16px]">Próximas Celebraciones</h3>
          <p className="font-sans text-white/30 text-[10px]">Planificación y coordinación</p>
        </div>
        <div className="flex items-center gap-2">
          {onNew && (
            <button onClick={onNew} className="flex items-center gap-1 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-ndfm-gold/25 transition-colors">
              <Plus size={12} /> Nuevo
            </button>
          )}
          <button onClick={() => { navigate("/service-planner"); window.scrollTo(0, 0); }} className="font-sans text-[10px] text-ndfm-gold font-bold flex items-center gap-0.5">
            Ver Todo <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {upcoming.length === 0 ? (
        <div className="p-8 text-center">
          <Clock size={24} className="text-white/15 mx-auto mb-2" />
          <p className="font-sans text-[12px] text-white/30">Sin servicios próximos</p>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {upcoming.map(s => (
            <button key={s.id} onClick={() => onSelect(s)} className="w-full text-left p-4 hover:bg-white/3 transition-colors group">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[s.status]}`} />
                    <span className="font-sans text-[10px] text-white/30">{s.date} · {s.time}</span>
                    <TimeUntil dateStr={s.date} timeStr={s.time} />
                  </div>
                  <h4 className="font-serif font-bold text-white text-[14px] group-hover:text-ndfm-gold transition-colors truncate">{s.title}</h4>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    {s.preacher_name && (
                      <span className="font-sans text-[10px] text-white/40 flex items-center gap-1"><User size={10} className="text-ndfm-gold/50" /> {s.preacher_name}</span>
                    )}
                    {s.worship_leader && (
                      <span className="font-sans text-[10px] text-white/40 flex items-center gap-1"><Music size={10} className="text-purple-400/50" /> {s.worship_leader}</span>
                    )}
                    {s.main_scripture && (
                      <span className="font-sans text-[10px] text-white/40 flex items-center gap-1"><BookOpen size={10} className="text-sky-400/50" /> {s.main_scripture}</span>
                    )}
                  </div>
                </div>
                <ChevronRight size={14} className="text-white/15 group-hover:text-ndfm-gold shrink-0 mt-2 transition-colors" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}