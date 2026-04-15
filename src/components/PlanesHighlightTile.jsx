import { useNavigate } from "react-router-dom";
import { BookOpen, Clock, Trophy, ChevronRight } from "lucide-react";

const FEATURED_PLANS = [
  { title: "7 Días de Oración Poderosa", days: 7, pts: 70, cat: "Oración", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=600&q=80" },
  { title: "Fe Inquebrantable: 7 Días", days: 7, pts: 70, cat: "Fe", img: "https://images.unsplash.com/photo-1445445290350-18a3b86e0b5a?w=600&q=80" },
  { title: "La Biblia en 90 Días", days: 90, pts: 900, cat: "Biblia Completa", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=80" },
  { title: "Identidad en Cristo: 7 Días", days: 7, pts: 70, cat: "Jóvenes", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80" },
];

export default function PlanesHighlightTile() {
  const navigate = useNavigate();

  return (
    <section className="py-4 lg:py-14 px-4 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between mb-4 lg:mb-6">
          <div>
            <span className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase block mb-0.5">CRECIMIENTO ESPIRITUAL</span>
            <h2 className="font-serif font-black text-white text-[22px] lg:text-[36px] leading-tight">Planes de Lectura</h2>
          </div>
          <button onClick={() => { navigate("/planes-lectura"); window.scrollTo(0, 0); }}
            className="flex items-center gap-1 bg-ndfm-gold/10 hover:bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[11px] lg:text-[12px] px-4 lg:px-5 py-2 lg:py-2.5 rounded-full border border-ndfm-gold/30 transition-all">
            Ver Todos <ChevronRight size={14} />
          </button>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-5">
          {FEATURED_PLANS.map((plan, i) => (
            <button
              key={i}
              onClick={() => { navigate("/planes-lectura"); window.scrollTo(0, 0); }}
              className="relative h-[160px] lg:h-[240px] rounded-2xl overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all text-left"
            >
              <img src={plan.img} alt={plan.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">{plan.cat}</span>
                </div>
                <h3 className="font-serif font-bold text-white text-[14px] lg:text-[16px] leading-tight mb-2">{plan.title}</h3>
                <div className="flex items-center gap-3 font-sans text-[10px] text-white/50">
                  <span className="flex items-center gap-1"><Clock size={10} /> {plan.days} días</span>
                  <span className="flex items-center gap-1"><Trophy size={10} className="text-ndfm-gold" /> {plan.pts} pts</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}