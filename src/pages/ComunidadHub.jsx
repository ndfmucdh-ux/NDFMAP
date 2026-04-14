import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { Home, Heart, Star, Users, Video, MessageCircle, ArrowRight } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { motion } from "framer-motion";

const SECTIONS = [
  { icon: MessageCircle, label: "Chat Comunitario", desc: "Únete a canales en tiempo real para oración, eventos y discipulado.", href: "/chat", image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=700&q=80" },
  { icon: Home, label: "Casas de Vida", desc: "Grupos pequeños que se reúnen en hogares para crecer en comunidad.", href: "/casas-de-vida", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80" },
  { icon: Heart, label: "Sistema de Oración", desc: "Únete a la red de intercesión de NDFM y presenta tus peticiones.", href: "/oracion", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { icon: Star, label: "Testimonios Escritos", desc: "Lee y comparte historias de lo que el Padre está haciendo en nuestra comunidad.", href: "/testimonios", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { icon: Video, label: "Testimonios Multimedia", desc: "Muro de testimonios en video con historias reales de transformación.", href: "/testimonios-multimedia", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
  { icon: Users, label: "Nuevos — Onboarding", desc: "¿Eres nuevo en NDFM? Conoce los pasos para conectarte a la familia.", href: "/onboarding", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
];

export default function ComunidadHub() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden min-h-[240px] lg:min-h-[340px]">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Comunidad" />
        <EditableHeader 
          pageId="comunidad-hub"
          icon={Users}
          defaultTag="LA FAMILIA DEL PADRE"
          defaultTitle="Hub de Comunidad"
          defaultSubtitle="Conéctate, ora, testifica y crece junto a la familia de Nación de Fe Michigan."
          defaultImage="https://images.unsplash.com/photo-1511895426328-dc8714191011?w=1600&q=80"
        />
      </div>

      <div className="py-12 lg:py-20 px-4 lg:px-20 relative z-20 -mt-6 lg:-mt-10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SECTIONS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + (i * 0.1) }}>
                <Link to={s.href} className="flex flex-col h-full bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] overflow-hidden group hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500">
                  <div className="relative h-[160px] lg:h-[220px] overflow-hidden shrink-0">
                    <img src={s.image} alt={s.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-[rgba(15,13,11,0.4)] to-[rgba(15,13,11,0.2)]" />
                    <div className="absolute bottom-5 left-6 w-14 h-14 rounded-2xl bg-ndfm-gold/20 backdrop-blur-md border border-ndfm-gold/30 flex items-center justify-center group-hover:bg-ndfm-gold transition-colors shadow-lg">
                      <Icon size={24} className="text-ndfm-gold group-hover:text-ndfm-dark transition-colors" />
                    </div>
                  </div>
                  <div className="p-5 lg:p-8 flex flex-col flex-1">
                    <h3 className="font-serif font-bold text-white text-[22px] mb-3 group-hover:text-ndfm-gold transition-colors">{s.label}</h3>
                    <p className="font-sans text-white/50 text-[14px] leading-relaxed mb-6 flex-1">{s.desc}</p>
                    <div className="flex items-center gap-2 font-sans text-[13px] font-bold text-ndfm-gold mt-auto group-hover:translate-x-2 transition-transform">
                      Ingresar a sección <ArrowRight size={16} />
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