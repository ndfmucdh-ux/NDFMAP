import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { parseISO } from "date-fns";

const ES_MONTHS_SHORT = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

const STATIC = [
  { id: "s1", title: "Noche de Adoración", category: "Adoración", date: "2026-04-12", time: "7:00 PM", location: "Santuario Principal", featured: true, image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { id: "s2", title: "Retiro de Jóvenes NDFM", category: "Jóvenes", date: "2026-04-19", time: "Sábado todo el día", location: "Camp Lake Michigan", featured: true, image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { id: "s3", title: "Conferencia de Familia", category: "Familia", date: "2026-04-26", time: "10:00 AM", location: "Salón Multiusos", featured: true, image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80" },
];

export default function EventsSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [events, setEvents] = useState(STATIC);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.Evento.list("-date", 10).then(data => {
      if (data.length > 0) setEvents([...data, ...STATIC].slice(0, 9));
    }).catch(() => {});
  }, []);

  return (
    <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-dark">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">AGENDA</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Próximos Eventos</h2>
          </div>
          <button onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }} className="hidden md:block font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
            Ver todos los eventos →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {events.slice(0, 4).map((ev, i) => {
            let day = "—", month = "";
            try { const d = parseISO(ev.date); day = d.getDate(); month = ES_MONTHS_SHORT[d.getMonth()]; } catch {}
            return (
              <div key={ev.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 80}ms` }} onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }}>
                <div className="relative h-[180px] overflow-hidden">
                  <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt={ev.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.6)] to-transparent" />
                  <span className="absolute top-4 left-4 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">{ev.category}</span>
                </div>
                <div className="p-5 flex gap-4">
                  <div className="text-center w-12 flex-shrink-0">
                    <span className="block font-sans font-black text-ndfm-gold text-[24px] leading-none">{day}</span>
                    <span className="font-sans text-[9px] font-bold tracking-wider text-white/40 uppercase">{month}</span>
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-white text-[15px] mb-1 leading-tight">{ev.title}</h4>
                    <p className="font-sans text-[11px] text-white/50">{ev.time}{ev.location ? ` · ${ev.location}` : ""}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="text-center md:hidden mt-8">
          <button onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }} className="bg-ndfm-gold/10 border border-[rgba(209,171,92,0.3)] text-ndfm-gold font-sans font-bold text-[13px] px-8 py-3 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all w-full sm:w-auto">
            Ver todos los eventos →
          </button>
        </div>
        <div className="text-center hidden md:block mt-8">
          <button onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }} className="bg-ndfm-gold/10 border border-[rgba(209,171,92,0.3)] text-ndfm-gold font-sans font-bold text-[13px] px-8 py-3 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
            Ver todos los eventos →
          </button>
        </div>
      </div>
    </section>
  );
}