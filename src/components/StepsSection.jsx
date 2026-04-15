import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, Map, HeartHandshake, Star, ArrowRight, ChevronDown, Footprints } from "lucide-react";

const STEPS = [
  { title: "Nuevos Creyentes", desc: "Primeros pasos en la fe", href: "/nuevos-creyentes", icon: Compass },
  { title: "Visita NDFM", desc: "Conoce la familia", href: "/visita", icon: Map },
  { title: "Casa de Vida", desc: "Grupos pequeños", href: "/casas-de-vida", icon: HeartHandshake },
  { title: "Sirve", desc: "Descubre tus dones", href: "/voluntarios", icon: Star },
];

export default function StepsSection() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="py-3 lg:py-20 px-4 lg:px-20 bg-ndfm-dark">
      <div className="max-w-[1200px] mx-auto">

        {/* === MOBILE: Expandable card like DevotionalTile === */}
        <div className="lg:hidden">
          <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.3)] rounded-[2rem] shadow-xl relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-ndfm-gold/10 rounded-full blur-3xl pointer-events-none" />

            {/* Always-visible header — tap to expand */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full flex items-start gap-4 p-5 relative z-10 text-left"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <div className="w-[56px] h-[56px] rounded-xl overflow-hidden shrink-0 border border-white/10">
                <img src="https://images.unsplash.com/photo-1476234251651-f353703a034d?w=200&q=80" alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="bg-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full border border-ndfm-gold/30">
                    TU CAMINO
                  </span>
                </div>
                <h3 className="font-serif font-bold text-white text-[17px] leading-tight">
                  Próximos Pasos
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
                  <p className="font-serif text-white/60 text-[13px] leading-relaxed mb-4">
                    Te acompañamos en cada etapa de tu crecimiento espiritual. Descubre tu camino.
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    {STEPS.map((s) => (
                      <button
                        key={s.title}
                        onClick={(e) => { e.stopPropagation(); navigate(s.href); window.scrollTo({ top: 0 }); }}
                        className="bg-white/5 border border-white/8 rounded-xl p-3.5 hover:bg-ndfm-gold/10 hover:border-ndfm-gold/30 transition-all text-left"
                      >
                        <s.icon size={20} className="text-ndfm-gold mb-1.5" />
                        <h4 className="font-sans font-bold text-white text-[12px] mb-0.5">{s.title}</h4>
                        <p className="font-sans text-white/45 text-[10px]">{s.desc}</p>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={(e) => { e.stopPropagation(); navigate("/primeros-pasos-hub"); window.scrollTo({ top: 0 }); }}
                    className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-colors"
                  >
                    Explorar Todos los Pasos <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* === DESKTOP: Full card === */}
        <div className="hidden lg:block">
          <div
            onClick={() => { navigate("/primeros-pasos-hub"); window.scrollTo({ top: 0 }); }}
            className="relative rounded-[2.5rem] overflow-hidden cursor-pointer group shadow-[0_20px_60px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_60px_rgba(209,171,92,0.15)] transition-all duration-500"
          >
            <div className="absolute inset-0">
              <img src="https://images.unsplash.com/photo-1476234251651-f353703a034d?w=1600&q=80" alt="Camino de fe" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-r from-ndfm-dark/95 via-ndfm-dark/80 to-ndfm-dark/60" />
            </div>
            <div className="relative z-10 p-12 lg:p-16">
              <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-1.5 rounded-full mb-5 backdrop-blur-md">
                TU CAMINO
              </span>
              <h2 className="font-serif font-black text-white text-[40px] leading-tight mb-3 group-hover:text-ndfm-gold transition-colors">
                Próximos Pasos
              </h2>
              <p className="font-serif text-white/60 text-[17px] max-w-[500px] mb-8 leading-relaxed">
                Te acompañamos en cada etapa de tu crecimiento espiritual. Descubre tu camino.
              </p>
              <div className="grid grid-cols-4 gap-4 mb-8">
                {STEPS.map((s) => (
                  <div
                    key={s.title}
                    onClick={(e) => { e.stopPropagation(); navigate(s.href); window.scrollTo({ top: 0 }); }}
                    className="bg-white/8 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-ndfm-gold/15 hover:border-ndfm-gold/40 transition-all duration-300 cursor-pointer"
                  >
                    <s.icon size={22} className="text-ndfm-gold mb-2" />
                    <h3 className="font-sans font-bold text-white text-[13px] mb-1">{s.title}</h3>
                    <p className="font-sans text-white/50 text-[11px]">{s.desc}</p>
                  </div>
                ))}
              </div>
              <div className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-7 py-3 rounded-full shadow-gold group-hover:bg-ndfm-gold-light transition-colors">
                Explorar Todos los Pasos <ArrowRight size={16} />
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}