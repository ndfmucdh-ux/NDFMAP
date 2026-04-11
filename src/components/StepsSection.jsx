import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Map, Compass, HeartHandshake, Star, ArrowRight } from "lucide-react";

const STEPS = [
  { num: "01", title: "Nuevos Creyentes", desc: "Da tus primeros pasos en la fe con nuestra guía interactiva.", href: "/nuevos-creyentes", icon: Compass },
  { num: "02", title: "Visita NDFM", desc: "Ven un domingo y conoce la familia. Te esperamos con los brazos abiertos.", href: "/visita", icon: Map },
  { num: "03", title: "Casa de Vida", desc: "Únete a un grupo pequeño para crecer en comunidad.", href: "/casas-de-vida", icon: HeartHandshake },
  { num: "04", title: "Sirve", desc: "Descubre tus dones y úsalos para el reino del Padre.", href: "/voluntarios", icon: Star },
];

export default function StepsSection() {
  const navigate = useNavigate();

  return (
    <section className="py-24 px-6 lg:px-20 bg-ndfm-deeper relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-[400px] bg-ndfm-gold/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="max-w-[1200px] mx-auto relative z-10">
        <div className="text-center mb-16">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TU CAMINO</span>
          <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(32px,5vw,48px)" }}>Próximos Pasos</h2>
          <p className="font-serif text-white/50 text-[16px] max-w-[600px] mx-auto">Queremos acompañarte en cada etapa de tu crecimiento espiritual. Estos son los pasos para integrarte completamente a nuestra familia.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              key={s.num} 
              onClick={() => { navigate(s.href); window.scrollTo({ top: 0 }); }} 
              className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] p-8 cursor-pointer group hover:border-[rgba(209,171,92,0.6)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-500 relative overflow-hidden flex flex-col h-full"
            >
              <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-ndfm-gold/10 transition-colors duration-500">
                <s.icon size={140} strokeWidth={1} />
              </div>
              <span className="block font-serif font-black text-ndfm-gold/40 text-[42px] leading-none mb-6 relative z-10 group-hover:text-ndfm-gold transition-colors">{s.num}</span>
              <h3 className="font-serif font-bold text-white text-[20px] mb-3 relative z-10">{s.title}</h3>
              <p className="font-serif text-white/60 text-[15px] leading-relaxed mb-8 flex-1 relative z-10">{s.desc}</p>
              
              <div className="mt-auto relative z-10">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-ndfm-gold text-white/40 group-hover:text-ndfm-dark transition-all duration-300 shadow-lg">
                  <ArrowRight size={16} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}