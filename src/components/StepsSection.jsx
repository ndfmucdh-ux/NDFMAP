import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, Map, HeartHandshake, Star, ArrowRight, ChevronUp } from "lucide-react";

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

        {/* === MOBILE: Image-header expand card like Devocional === */}
        <div className="lg:hidden">
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden shadow-xl">
            {/* Image header — always visible, tap to expand */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full relative h-[140px] overflow-hidden text-left"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <img
                src="https://images.unsplash.com/photo-1476234251651-f353703a034d?w=800&q=80"
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/40 to-transparent" />
              {/* Category pill */}
              <span className="absolute top-3 left-3 bg-ndfm-gold/90 text-ndfm-dark font-sans font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full">
                TU CAMINO
              </span>
              {/* Title overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between">
                <h3 className="font-serif font-bold text-white text-[18px] leading-tight pr-8">
                  Próximos Pasos
                </h3>
                {expanded && (
                  <div className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
                    <ChevronUp size={16} className="text-white/70" />
                  </div>
                )}
              </div>
            </button>

            {/* Expanded content — seamless below header */}
            {expanded && (
              <div className="px-5 py-5 border-t border-white/6">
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
              <h2 className="font-serif font-black text-white text-[40px] leading-tight mb-3 group-hover:text-ndfm-gold transition-colors">Próximos Pasos</h2>
              <p className="font-serif text-white/60 text-[17px] max-w-[500px] mb-8 leading-relaxed">Te acompañamos en cada etapa de tu crecimiento espiritual.</p>
              <div className="grid grid-cols-4 gap-4 mb-8">
                {STEPS.map((s) => (
                  <div key={s.title} onClick={(e) => { e.stopPropagation(); navigate(s.href); window.scrollTo({ top: 0 }); }}
                    className="bg-white/8 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-ndfm-gold/15 hover:border-ndfm-gold/40 transition-all duration-300 cursor-pointer">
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