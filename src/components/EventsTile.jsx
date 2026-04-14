import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Calendar, ChevronRight, MapPin, Clock } from "lucide-react";
import { parseISO } from "date-fns";

const ES_MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

export default function EventsTile() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    base44.entities.Evento.list("-date", 4).then(data => {
      if (data.length > 0) setEvents(data.slice(0, 4));
    }).catch(() => {});
  }, []);

  const go = () => { navigate("/calendario"); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-4 lg:py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.2)] rounded-[2rem] p-6 md:p-8 shadow-xl overflow-hidden relative">
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-ndfm-gold/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
              <Calendar size={18} className="text-ndfm-gold" />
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

        <div className="grid grid-cols-2 gap-3 relative z-10">
          {events.length === 0 ? (
            <div className="col-span-2 text-center py-8">
              <Calendar size={32} className="text-white/15 mx-auto mb-2" />
              <p className="font-sans text-[12px] text-white/30">Sin eventos próximos</p>
            </div>
          ) : events.map(ev => {
            let day = "—", month = "";
            try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS[d.getMonth()]; } catch {}
            return (
              <div key={ev.id} onClick={go}
                className="bg-black/30 border border-white/8 hover:border-ndfm-gold/30 rounded-xl p-3.5 cursor-pointer transition-all group">
                <div className="flex items-start gap-3">
                  <div className="text-center shrink-0 bg-ndfm-gold/10 rounded-lg px-2.5 py-1.5">
                    <span className="block font-sans font-black text-ndfm-gold text-[18px] leading-none">{day}</span>
                    <span className="font-sans text-[8px] font-bold text-white/40 uppercase">{month}</span>
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif font-bold text-white text-[13px] leading-tight line-clamp-2 group-hover:text-ndfm-gold transition-colors">{ev.title}</h4>
                    {ev.time && <p className="font-sans text-[10px] text-white/40 mt-1 flex items-center gap-1"><Clock size={9} />{ev.time}</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}