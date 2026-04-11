import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Clock } from "lucide-react";

const SERMONS = [
  { id: 1, title: "Diseño y Propósito del Padre", speaker: "Pastor Principal", series: "Identidad en el Reino", date: "30 Mar", duration: "52 min", thumbnail: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
  { id: 2, title: "El Hijo que Gobierna", speaker: "Pastor Principal", series: "Gobierno del Reino", date: "23 Mar", duration: "48 min", thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { id: 3, title: "Paternidad Espiritual", speaker: "Pastor Principal", series: "Paternidad", date: "16 Mar", duration: "55 min", thumbnail: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80" },
];

export default function SermonGrid() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-10 lg:py-20 px-6 lg:px-20 bg-ndfm-deeper">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">MENSAJES RECIENTES</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Últimas Predicaciones</h2>
          </div>
          <button onClick={() => { navigate("/blog-predicaciones"); window.scrollTo({ top: 0 }); }} className="hidden md:block font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
            Ver todos →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERMONS.map((s, i) => (
            <div key={s.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 80}ms` }} onClick={() => { navigate("/blog-predicaciones"); window.scrollTo({ top: 0 }); }}>
              <div className="relative h-[180px] overflow-hidden">
                <img src={s.thumbnail} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.45)]" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                    <Play size={18} className="text-ndfm-dark ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-3 right-3 flex items-center gap-1 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <Clock size={9} />{s.duration}
                </span>
              </div>
              <div className="p-5">
                <span className="block font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{s.series}</span>
                <h4 className="font-serif font-bold text-white text-[16px] mb-1 leading-tight">{s.title}</h4>
                <p className="font-sans font-semibold text-ndfm-gold text-[12px] mb-1">{s.speaker}</p>
                <p className="font-sans text-[11px] text-white/35">{s.date}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <button onClick={() => { navigate("/blog-predicaciones"); window.scrollTo({ top: 0 }); }} className="font-sans text-[13px] font-semibold text-ndfm-gold">Ver todos →</button>
        </div>
      </div>
    </section>
  );
}