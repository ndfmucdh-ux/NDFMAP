import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Calendar, ChevronRight, Clock, MapPin } from "lucide-react";
import { parseISO, compareAsc } from "date-fns";

const ES_MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

export default function EventsTile() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    base44.entities.Evento.list("-date", 20).then(data => {
      const today = new Date().toISOString().split('T')[0];
      const sorted = data.filter(e => e.date && e.date >= today).sort((a, b) => {
        try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; }
      });
      setEvents(sorted.slice(0, 4));
    }).catch(() => {});
  }, []);

  const go = () => { navigate("/calendario"); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-3 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="bg-gradient-to-br from-ndfm-deeper to-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl lg:rounded-[2rem] p-4 md:p-8 shadow-xl overflow-hidden relative">
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-ndfm-gold/8 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
              <Calendar size={16} className="text-ndfm-gold" />
            </div>
            <div>
              <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">AGENDA</span>
              <h3 className="font-serif font-bold text-white text-[18px] leading-tight">Próximos Eventos</h3>
            </div>
          </div>
          <button onClick={go} className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-1">
            Ver todos <ChevronRight size={14} />
          </button>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-6 bg-white/[0.03] rounded-xl border border-white/[0.06] relative z-10">
            <Calendar size={20} className="text-white/15 mx-auto mb-1.5" />
            <p className="font-sans text-[11px] text-white/30">Sin eventos próximos</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 relative z-10">
            {events.map(ev => {
              let day = "—", month = "";
              try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS[d.getMonth()]; } catch {}
              return (
                <div key={ev.id} onClick={go}
                  className="bg-black/30 border border-white/8 hover:border-ndfm-gold/30 rounded-xl overflow-hidden cursor-pointer transition-all group">
                  <div className="relative h-[70px] md:h-[100px]">
                    <img
                      src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80"}
                      alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm rounded-lg px-1.5 py-0.5 text-center min-w-[28px] shadow-sm">
                      <span className="block font-sans font-black text-ndfm-dark text-[13px] leading-none">{day}</span>
                      <span className="font-sans text-[7px] font-bold text-ndfm-gold-deep uppercase leading-tight">{month}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-2.5">
                      <h4 className="font-serif font-bold text-white text-[12px] leading-tight line-clamp-2">{ev.title}</h4>
                    </div>
                  </div>
                  {(ev.time || ev.location) && (
                    <div className="px-3 py-2 space-y-0.5">
                      {ev.time && <span className="flex items-center gap-1 font-sans text-[9px] text-white/50"><Clock size={8} />{ev.time}</span>}
                      {ev.location && <span className="flex items-center gap-1 font-sans text-[9px] text-white/35 truncate"><MapPin size={8} />{ev.location}</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}