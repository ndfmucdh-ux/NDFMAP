import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, ChevronDown } from "lucide-react";

export default function QuienesSomosSection() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="py-4 lg:py-12 px-4 lg:px-20 max-w-[1200px] mx-auto">
      {/* === MOBILE: Expandable card === */}
      <div className="lg:hidden">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full relative overflow-hidden rounded-2xl border border-white/8 active:scale-[0.99] text-left"
          style={{ WebkitTapHighlightColor: 'transparent', transition: 'transform 0.1s' }}
        >
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80"
              alt=""
              className="w-full h-full object-cover"
              style={{ filter: 'brightness(0.3)' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
          </div>
          <div className="relative z-10 flex items-center gap-4 px-5 py-5">
            <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
              <Users size={20} className="text-ndfm-gold" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-sans text-[9px] font-bold tracking-[3px] text-ndfm-gold uppercase block">QUIÉNES SOMOS</span>
              <h3 className="font-serif font-bold text-white text-[16px] leading-tight mt-0.5">Una iglesia que discipula Naciones</h3>
            </div>
            <ChevronDown
              size={18}
              className="text-white/40 shrink-0"
              style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s ease' }}
            />
          </div>
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="mt-1 rounded-2xl border border-white/8 bg-ndfm-surface overflow-hidden">
            <div className="relative h-[140px] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80"
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-ndfm-surface/40 to-transparent" />
            </div>
            <div className="px-5 pb-5 -mt-6 relative z-10">
              <p className="font-serif text-white/70 text-[13px] leading-relaxed mb-4">
                Nación de Fe Michigan es una iglesia hispana en el corazón de Michigan, comprometida con revelar el corazón del Padre a cada generación. Somos parte de la Red Apostólica Nación de Fe y también fundadores de la red Apostólica UCDH.
              </p>
              <blockquote className="border-l-3 border-ndfm-gold pl-3 py-1.5 mb-5" style={{ borderLeftWidth: '3px' }}>
                <p className="font-serif italic text-ndfm-gold-light text-[13px] leading-relaxed">
                  "Porque todos los que son guiados por el Espíritu de Dios, estos son hijos de Dios."
                </p>
                <cite className="font-sans text-[10px] text-white/40 mt-1 block not-italic tracking-wider">— Romanos 8:14-17</cite>
              </blockquote>
              <button
                onClick={() => { navigate("/equipo-ministerial"); window.scrollTo(0, 0); }}
                className="flex items-center gap-2 bg-ndfm-gold/15 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark border border-ndfm-gold/40 font-sans font-bold text-[12px] px-5 py-2.5 rounded-full transition-all"
              >
                Conoce Nuestro Equipo <Users size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* === DESKTOP: Full card (unchanged) === */}
      <div className="hidden lg:block">
        <div className="relative rounded-[2rem] overflow-hidden group border border-white/8 hover:border-ndfm-gold/30 transition-all duration-500 shadow-2xl">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80"
              alt="Quiénes Somos"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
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