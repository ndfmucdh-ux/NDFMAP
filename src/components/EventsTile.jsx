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
      const sorted = data.filter(e => e.date).sort((a, b) => {
        try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; }
      });
      setEvents(sorted.slice(0, 6));
    }).catch(() => {});
  }, []);

  const go = () => { navigate("/calendario"); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-4 lg:py-6 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-ndfm-gold/15 flex items-center justify-center">
            <Calendar size={12} className="text-ndfm-gold" />
          </div>
          <h3 className="font-sans font-bold text-white text-[13px]">Próximos Eventos</h3>
        </div>
        <button onClick={go} className="font-sans text-[10px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-0.5">
          Ver todos <ChevronRight size={12} />
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-6 bg-white/[0.03] rounded-2xl border border-white/[0.06]">
          <Calendar size={20} className="text-white/15 mx-auto mb-1.5" />
          <p className="font-sans text-[11px] text-white/30">Sin eventos próximos</p>
        </div>
      ) : (
        <div className="flex gap-2.5 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
          {events.map(ev => {
            let day = "—", month = "";
            try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS[d.getMonth()]; } catch {}
            return (
              <div
                key={ev.id}
                onClick={go}
                className="shrink-0 w-[140px] snap-start cursor-pointer group"
              >
                <div className="relative h-[100px] rounded-2xl overflow-hidden border border-white/[0.08] group-hover:border-ndfm-gold/30"
                  style={{ transition: 'border-color 0.25s' }}>
                  <img
                    src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80"}
                    alt="" className="absolute inset-0 w-full h-full object-cover"
                    style={{ transition: 'transform 0.4s ease' }}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Date badge */}
                  <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-sm rounded-lg px-1.5 py-0.5 text-center min-w-[28px] shadow-sm">
                    <span className="block font-sans font-black text-ndfm-dark text-[13px] leading-none">{day}</span>
                    <span className="font-sans text-[7px] font-bold text-ndfm-gold-deep uppercase leading-tight">{month}</span>
                  </div>

                  {/* Title overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-2">
                    <h4 className="font-sans font-bold text-white text-[10.5px] leading-tight line-clamp-2">{ev.title}</h4>
                  </div>
                </div>

                {/* Meta below card */}
                <div className="mt-1.5 px-0.5 space-y-0.5">
                  {ev.time && (
                    <span className="flex items-center gap-1 font-sans text-[9px] text-white/40">
                      <Clock size={8} className="shrink-0" />{ev.time}
                    </span>
                  )}
                  {ev.location && (
                    <span className="flex items-center gap-1 font-sans text-[9px] text-white/30 truncate">
                      <MapPin size={8} className="shrink-0" />{ev.location}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {/* See all card */}
          <div
            onClick={go}
            className="shrink-0 w-[100px] snap-start flex flex-col items-center justify-center h-[100px] rounded-2xl border border-dashed border-ndfm-gold/20 hover:border-ndfm-gold/40 cursor-pointer bg-white/[0.02] hover:bg-white/[0.04]"
            style={{ transition: 'border-color 0.2s, background 0.2s' }}
          >
            <ChevronRight size={20} className="text-ndfm-gold/50 mb-1" />
            <span className="font-sans text-[10px] font-bold text-ndfm-gold/60">Ver todos</span>
          </div>
        </div>
      )}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
}