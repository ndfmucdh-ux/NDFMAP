import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Flame, Crown, Shield, Heart, Users, ArrowRight } from "lucide-react";

const MINISTERIOS = [
  { label: "SuperKids", icon: Star, desc: "Ministerio infantil (2–12 años)", href: "/superkids", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { label: "YouthVerse", icon: Flame, desc: "Ministerio juvenil", href: "/youthverse", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { label: "Hijas del Rey", icon: Crown, desc: "Ministerio de mujeres", href: "/hijas-del-rey", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80" },
  { label: "Hijos del Rey", icon: Shield, desc: "Ministerio de hombres", href: "/hijos-del-rey", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { label: "Matrimonios de Influencia", icon: Heart, desc: "Ministerio de parejas", href: "/matrimonios", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
  { label: "Voluntarios", icon: Users, desc: "Sirve en la casa de Dios", href: "/voluntarios", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
];

export default function MinisteriosHub() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="mt-8">
            <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full mb-5 shadow-lg backdrop-blur">
              <Heart size={14} /> DEPARTAMENTOS
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1 }}>Hub de Ministerios</h1>
            <div className="w-12 h-1 bg-ndfm-gold mx-auto mb-6 rounded-full" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Cada ministerio es un espacio donde encontrarás familia, propósito y crecimiento espiritual integral.</p>
          </motion.div>
        </div>
      </div>

      <div className="py-20 px-6 lg:px-20 relative z-20 -mt-10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {MINISTERIOS.map((m, i) => {
            const Icon = m.icon;
            return (
              <motion.div key={m.label} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + (i * 0.1) }}>
                <Link to={m.href} className="flex flex-col h-full bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] overflow-hidden group hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500">
                  <div className="relative h-[220px] overflow-hidden shrink-0">
                    <img src={m.image} alt={m.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-[rgba(15,13,11,0.4)] to-[rgba(15,13,11,0.2)]" />
                    <div className="absolute bottom-5 left-6 w-14 h-14 rounded-2xl bg-ndfm-gold/20 backdrop-blur-md border border-ndfm-gold/30 flex items-center justify-center group-hover:bg-ndfm-gold transition-colors shadow-lg">
                      <Icon size={24} className="text-ndfm-gold group-hover:text-ndfm-dark transition-colors" />
                    </div>
                  </div>
                  <div className="p-8 flex flex-col flex-1">
                    <h3 className="font-serif font-bold text-white text-[22px] mb-3 group-hover:text-ndfm-gold transition-colors">{m.label}</h3>
                    <p className="font-sans text-white/50 text-[14px] leading-relaxed mb-6 flex-1">{m.desc}</p>
                    <div className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold mt-auto group-hover:translate-x-2 transition-transform">
                      Conocer más <ArrowRight size={16} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
      <Footer />
    </div>
  );
}