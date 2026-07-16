import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Calendar, ChevronRight, Clock, MapPin, UserPlus } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";
import QuickEventRegister from "./home/QuickEventRegister";
import { parseISO } from "date-fns";

const ES_MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

export default function EventsTile() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [rsvpEvent, setRsvpEvent] = useState(null);

  useEffect(() => {
    base44.entities.Evento.list("-date", 30).then(data => {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      
      const future = data.filter(e => e.date && e.date >= todayStr);
      const sorted = future.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
      
      if (sorted.length > 0) {
        setEvents(sorted.slice(0, 12));
      } else if (data.length > 0) {
        const recent = [...data].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setEvents(recent.slice(0, 8));
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const go = () => { navigate("/calendario"); window.scrollTo({ top: 0 }); };

  const count = events.length;
  // Each card is w-[220px]+gap(12) on mobile, w-[280px]+gap(16) on desktop
  // We triple the cards for infinite loop, so shift by one full set
  const mobileShift = count * 232;
  const desktopShift = count * 296;
  
  if (loading) {
    return (
      <section className="py-4 lg:py-8 bg-ndfm-dark" aria-label="Cargando próximos eventos" aria-busy="true">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-20 grid grid-flow-col auto-cols-[220px] gap-3 overflow-hidden animate-pulse motion-reduce:animate-none">
          {[1, 2, 3].map((item) => <div key={item} className="h-44 rounded-[1.25rem] border border-white/[0.05] bg-white/[0.03]" />)}
        </div>
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <section className="py-4 lg:py-8 bg-ndfm-dark overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase">PRÓXIMOS EVENTOS</span>
            </div>
            <button onClick={go} className="font-sans text-[10px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-0.5">
              Ver todos <ChevronRight size={12} />
            </button>
          </div>
          <div className="relative text-center py-8 bg-ndfm-surface rounded-2xl border border-white/6">
            <Calendar size={24} className="text-white/15 mx-auto mb-2" />
            <p className="font-sans text-[12px] text-white/30">Sin eventos próximos</p>
            <UcdhWatermark className="absolute bottom-2 right-2 w-10 h-10" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="py-4 lg:py-8 bg-ndfm-dark overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-1">AGENDA</span>
            <h2 className="font-serif font-bold text-white text-[22px] lg:text-[32px]">Próximos Eventos</h2>
          </div>
          <button onClick={go} className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-1">
            Ver todos <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div
        className={`relative w-full overflow-hidden ${visible ? "opacity-100" : "opacity-0"} transition-opacity duration-1000`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div
          className="flex gap-3 md:gap-4 py-2 px-4 events-track"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {[...events, ...events, ...events].map((ev, i) => {
            let day = "—", month = "";
            try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS[d.getMonth()]; } catch {}
            return (
              <div
                key={i}
                className="w-[220px] md:w-[280px] shrink-0 bg-white/[0.025] border border-white/[0.05] rounded-[1.25rem] overflow-hidden cursor-pointer hover:border-ndfm-gold/20 transition-[border-color] duration-300 group/card relative"
              >
                {/* RSVP overlay */}
                {rsvpEvent === ev.id && (
                  <QuickEventRegister event={ev} onClose={() => setRsvpEvent(null)} />
                )}
                <div onClick={go} className="relative h-[90px] md:h-[110px]">
                  <img
                    src={ev.image_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80"}
                    alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" style={{ backgroundColor: '#171411' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute top-2 left-2 bg-gradient-to-br from-ndfm-gold to-amber-500 backdrop-blur-sm rounded-lg px-2 py-1 text-center min-w-[34px] shadow-gold">
                    <span className="block font-sans font-black text-ndfm-dark text-[14px] leading-none">{day}</span>
                    <span className="font-sans text-[7px] font-bold text-ndfm-dark/70 uppercase leading-tight">{month}</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-2.5">
                    <h4 className="font-sans font-bold text-white text-[12px] leading-tight line-clamp-2 group-hover/card:text-ndfm-gold-light transition-colors duration-300">{ev.title}</h4>
                  </div>
                </div>
                <div className="px-4 py-3 space-y-1.5">
                  {ev.time && <span className="flex items-center gap-1 font-sans text-[10px] text-ndfm-gold/60"><Clock size={9} />{ev.time}</span>}
                  {ev.location && <span className="flex items-center gap-1 font-sans text-[10px] text-white/35 truncate"><MapPin size={9} />{ev.location}</span>}
                  <button
                    onClick={(e) => { e.stopPropagation(); setPaused(true); setRsvpEvent(ev.id); }}
                    className="w-full mt-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[10px] hover:bg-ndfm-gold/20 transition-all"
                  >
                    <UserPlus size={11} /> Confirmar Asistencia
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scrollEvents_${count} {
          0% { transform: translateX(0); }
          100% { transform: translateX(-${mobileShift}px); }
        }
        @keyframes scrollEventsDesktop_${count} {
          0% { transform: translateX(0); }
          100% { transform: translateX(-${desktopShift}px); }
        }
        .events-track {
          animation: scrollEvents_${count} ${Math.max(count * 4, 20)}s linear infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .events-track { animation: none !important; }
        }
        @media (min-width: 768px) {
          .events-track {
            animation: scrollEventsDesktop_${count} ${Math.max(count * 5, 30)}s linear infinite;
          }
        }
      ` }} />
    </section>
  );
}