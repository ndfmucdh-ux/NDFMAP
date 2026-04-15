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
  const go = () => { navigate("/planes-lectura"); window.scrollTo(0, 0); };

  return (
    <section className="py-3 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="bg-gradient-to-br from-ndfm-deeper to-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl lg:rounded-[2rem] p-4 md:p-8 shadow-xl overflow-hidden relative">
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-ndfm-gold/8 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
              <BookOpen size={16} className="text-ndfm-gold" />
            </div>
            <div>
              <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">CRECIMIENTO</span>
              <h3 className="font-serif font-bold text-white text-[18px] leading-tight">Planes de Lectura</h3>
            </div>
          </div>
          <button onClick={go} className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light flex items-center gap-1">
            Ver todos <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 relative z-10">
          {FEATURED_PLANS.map((plan, i) => (
            <button
              key={i}
              onClick={go}
              className="relative h-[70px] md:h-[100px] lg:h-[120px] rounded-xl overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all text-left"
            >
              <img src={plan.img} alt={plan.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">{plan.cat}</span>
                </div>
                <h4 className="font-serif font-bold text-white text-[12px] leading-tight line-clamp-2 group-hover:text-ndfm-gold transition-colors">{plan.title}</h4>
                <div className="hidden md:flex items-center gap-3 font-sans text-[9px] text-white/50 mt-1">
                  <span className="flex items-center gap-1"><Clock size={9} /> {plan.days} días</span>
                  <span className="flex items-center gap-1"><Trophy size={9} className="text-ndfm-gold" /> {plan.pts} pts</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}