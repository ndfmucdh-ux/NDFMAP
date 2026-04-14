import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Calendar, ChevronRight, Clock, Edit2 } from "lucide-react";
import { parseISO, compareAsc } from "date-fns";
import { useAuth } from "@/lib/AuthContext";

const ES_MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

export default function EventsTile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [events, setEvents] = useState([]);

  useEffect(() => {
    base44.entities.Evento.list("-date", 20).then(data => {
      if (data.length > 0) {
        const sorted = data.filter(e => e.date).sort((a, b) => { try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; } });
        setEvents(sorted.slice(0, 4));
      }
    }).catch(() => {});
  }, []);

  const go = () => { navigate("/calendario"); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-3 lg:py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-ndfm-gold/15 flex items-center justify-center">
            <Calendar size={14} className="text-ndfm-gold" />
          </div>
          <h3 className="font-serif font-bold text-white text-[15px] leading-tight">Próximos Eventos</h3>
        </div>
        <button onClick={go} className="font-sans text-[10px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-1">
          Ver todos <ChevronRight size={13} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {events.length === 0 ? (
          <div className="col-span-2 text-center py-8 bg-ndfm-surface rounded-xl border border-white/8">
            <Calendar size={24} className="text-white/15 mx-auto mb-2" />
            <p className="font-sans text-[11px] text-white/30">Sin eventos próximos</p>
          </div>
        ) : events.map(ev => {
          let day = "—", month = "";
          try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS[d.getMonth()]; } catch {}
          return (
            <div key={ev.id} onClick={go}
              className="relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer group border border-white/8 hover:border-ndfm-gold/30 transition-all">
              <img
                src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80"}
                alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

              {/* Date badge */}
              <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur rounded-md px-1.5 py-0.5 text-center min-w-[32px] shadow">
                <span className="block font-sans font-black text-ndfm-dark text-[14px] leading-none">{day}</span>
                <span className="font-sans text-[6px] font-bold text-ndfm-gold-deep uppercase">{month}</span>
              </div>

              {/* Admin edit */}
              {isAdmin && (
                <button onClick={(e) => { e.stopPropagation(); navigate("/calendario"); window.scrollTo({ top: 0 }); }}
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 backdrop-blur rounded-full flex items-center justify-center text-white/60 hover:text-ndfm-gold opacity-0 group-hover:opacity-100 transition-all z-10">
                  <Edit2 size={10} />
                </button>
              )}

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-2.5">
                <h4 className="font-serif font-bold text-white text-[11px] leading-tight mb-0.5 line-clamp-2 group-hover:text-ndfm-gold transition-colors">{ev.title}</h4>
                {ev.time && <span className="flex items-center gap-0.5 font-sans text-[8px] text-white/45"><Clock size={7} />{ev.time}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}