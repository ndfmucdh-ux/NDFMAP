import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Calendar, ChevronRight, MapPin, Clock, Star } from "lucide-react";
import { parseISO, compareAsc } from "date-fns";

const ES_MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

const FALLBACK_EVENTS = [
  { id: "f1", title: "Noche de Adoración", category: "Adoración", date: "2026-04-18", time: "7:00 PM", location: "Santuario Principal", image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", featured: true },
  { id: "f2", title: "Retiro de Jóvenes NDFM", category: "Jóvenes", date: "2026-04-19", time: "Sábado todo el día", location: "Camp Lake Michigan", image_url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", featured: true },
  { id: "f3", title: "Conferencia de Familia", category: "Familia", date: "2026-04-26", time: "10:00 AM – 5:00 PM", location: "Salón Multiusos", image_url: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80", featured: true },
];

export default function EventsTile() {
  const navigate = useNavigate();
  const [events, setEvents] = useState(FALLBACK_EVENTS);

  useEffect(() => {
    base44.entities.Evento.list("-date", 20).then(data => {
      if (data.length > 0) {
        const sorted = data
          .filter(e => e.date)
          .sort((a, b) => { try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; } });
        const featured = sorted.filter(e => e.featured).slice(0, 3);
        setEvents(featured.length >= 3 ? featured : sorted.slice(0, 3));
      }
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {events.map(ev => {
            let day = "—", month = "";
            try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS[d.getMonth()]; } catch {}
            return (
              <div key={ev.id} onClick={go}
                className="relative h-[180px] md:h-[200px] rounded-2xl overflow-hidden cursor-pointer group border border-white/8 hover:border-ndfm-gold/30 transition-all">
                <img src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                {/* Date badge */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md rounded-xl px-2.5 py-1.5 text-center min-w-[48px] shadow-lg">
                  <span className="block font-sans font-black text-ndfm-gold-deep text-[18px] leading-none">{day}</span>
                  <span className="font-sans text-[8px] font-bold text-ndfm-dark/60 uppercase">{month}</span>
                </div>
                {ev.featured && (
                  <div className="absolute top-3 right-3">
                    <Star size={14} className="text-ndfm-gold fill-ndfm-gold" />
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h4 className="font-serif font-bold text-white text-[15px] leading-tight mb-1 group-hover:text-ndfm-gold transition-colors line-clamp-2">{ev.title}</h4>
                  <div className="flex items-center gap-3 font-sans text-[10px] text-white/60">
                    {ev.time && <span className="flex items-center gap-1"><Clock size={9} />{ev.time}</span>}
                    {ev.location && <span className="flex items-center gap-1 truncate"><MapPin size={9} />{ev.location}</span>}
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