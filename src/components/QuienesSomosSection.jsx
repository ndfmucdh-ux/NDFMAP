import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, ChevronDown } from "lucide-react";

export default function QuienesSomosSection() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="py-3 lg:py-12 px-4 lg:px-20 max-w-[1200px] mx-auto">
      {/* === MOBILE: Expandable card like DevotionalTile === */}
      <div className="lg:hidden">
        <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2rem] shadow-xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-ndfm-gold/10 rounded-full blur-3xl pointer-events-none" />

          {/* Always-visible header — tap to expand */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-start gap-4 p-5 relative z-10 text-left"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <div className="w-[56px] h-[56px] rounded-xl overflow-hidden shrink-0 border border-white/10">
              <img src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=200&q=80" alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full border border-ndfm-gold/30">
                  QUIÉNES SOMOS
                </span>
              </div>
              <h3 className="font-serif font-bold text-white text-[17px] leading-tight">
                Una iglesia que discipula Naciones
              </h3>
            </div>
            <ChevronDown
              size={18}
              className="text-white/30 shrink-0 mt-1"
              style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s ease' }}
            />
          </button>

          {/* Expanded content — opens below header seamlessly */}
          {expanded && (
            <div className="px-5 pb-5 relative z-10">
              <div className="border-t border-white/8 pt-4">
                <p className="font-serif text-white/70 text-[13px] leading-relaxed mb-4">
                  Nación de Fe Michigan es una iglesia hispana en el corazón de Michigan, comprometida con revelar el corazón del Padre a cada generación. Somos parte de la Red Apostólica Nación de Fe y también fundadores de la red Apostólica UCDH.
                </p>
                <blockquote className="border-l-[3px] border-ndfm-gold pl-3 py-1.5 mb-5">
                  <p className="font-serif italic text-ndfm-gold-light text-[13px] leading-relaxed">
                    "Porque todos los que son guiados por el Espíritu de Dios, estos son hijos de Dios."
                  </p>
                  <cite className="font-sans text-[10px] text-white/40 mt-1 block not-italic tracking-wider">— Romanos 8:14-17</cite>
                </blockquote>
                <button
                  onClick={(e) => { e.stopPropagation(); navigate("/equipo-ministerial"); window.scrollTo(0, 0); }}
                  className="flex items-center gap-2 bg-ndfm-gold/15 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark border border-ndfm-gold/40 font-sans font-bold text-[12px] px-5 py-2.5 rounded-full transition-all"
                >
                  Conoce Nuestro Equipo <Users size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* === DESKTOP: Full card === */}
      <div className="hidden lg:block">
        <div className="relative rounded-[2rem] overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all duration-500 shadow-2xl">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80" alt="Quiénes Somos" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806] via-[#0A0806]/70 to-[#0A0806]/30" />
          </div>
          <div className="relative z-10 px-12 py-16">
            <div className="max-w-[700px]">
              <span className="inline-block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">QUIÉNES SOMOS</span>
              <h2 className="font-serif font-black text-white text-[40px] leading-[1.1] mb-5">Una iglesia que discipula Naciones</h2>
              <p className="font-serif text-white/70 text-[17px] leading-relaxed mb-6">
                Nación de Fe Michigan es una iglesia hispana en el corazón de Michigan, comprometida con revelar el corazón del Padre a cada generación. Somos parte de la Red Apostólica Nación de Fe y también fundadores de la red Apostólica UCDH.
              </p>
              <blockquote className="border-l-4 border-ndfm-gold pl-4 py-2 mb-8">
                <p className="font-serif italic text-ndfm-gold-light text-[16px] leading-relaxed">
                  "Porque todos los que son guiados por el Espíritu de Dios, estos son hijos de Dios."
                </p>
                <cite className="font-sans text-[11px] text-white/40 mt-2 block not-italic tracking-wider">— Romanos 8:14-17</cite>
              </blockquote>
            </div>
            <button
              onClick={() => { navigate("/equipo-ministerial"); window.scrollTo(0, 0); }}
              className="inline-flex items-center gap-2 bg-ndfm-gold/15 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark border border-ndfm-gold/40 font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-all duration-300 shadow-lg hover:shadow-gold"
            >
              Conoce Nuestro Equipo <Users size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}