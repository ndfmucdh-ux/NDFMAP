import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass, Map, HeartHandshake, Star, ArrowRight } from "lucide-react";

const STEPS = [
  { title: "Nuevos Creyentes", desc: "Primeros pasos en la fe", href: "/nuevos-creyentes", icon: Compass },
  { title: "Visita NDFM", desc: "Conoce la familia", href: "/visita", icon: Map },
  { title: "Casa de Vida", desc: "Grupos pequeños", href: "/casas-de-vida", icon: HeartHandshake },
  { title: "Sirve", desc: "Descubre tus dones", href: "/voluntarios", icon: Star },
];

export default function StepsSection() {
  const navigate = useNavigate();

  return (
    <section className="py-12 lg:py-20 px-6 lg:px-20 bg-ndfm-dark">
      <div className="max-w-[1200px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          onClick={() => { navigate("/primeros-pasos-hub"); window.scrollTo({ top: 0 }); }}
          className="relative rounded-[2.5rem] overflow-hidden cursor-pointer group shadow-[0_20px_60px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_60px_rgba(209,171,92,0.15)] transition-all duration-500"
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1476234251651-f353703a034d?w=1600&q=80" 
              alt="Camino de fe" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ndfm-dark/95 via-ndfm-dark/80 to-ndfm-dark/60" />
          </div>

          {/* Content */}
          <div className="relative z-10 p-8 md:p-12 lg:p-16">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-1.5 rounded-full mb-5 backdrop-blur-md">
              TU CAMINO
            </span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight mb-3 group-hover:text-ndfm-gold transition-colors">
              Próximos Pasos
            </h2>
            <p className="font-serif text-white/60 text-[15px] md:text-[17px] max-w-[500px] mb-8 leading-relaxed">
              Te acompañamos en cada etapa de tu crecimiento espiritual. Descubre tu camino.
            </p>

            {/* Mini Steps Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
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
        </motion.div>
      </div>
    </section>
  );
}