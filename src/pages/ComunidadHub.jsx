import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { Home, Heart, Star, Users, Video } from "lucide-react";

import { MessageCircle } from "lucide-react";

const SECTIONS = [
  { icon: MessageCircle, label: "Chat Comunitario", desc: "Únete a canales en tiempo real para oración, eventos y discipulado.", href: "/chat", color: "from-indigo-900/40 to-indigo-700/10", image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=700&q=80" },
  { icon: Home, label: "Casas de Vida", desc: "Grupos pequeños que se reúnen en hogares para crecer en comunidad.", href: "/casas-de-vida", color: "from-amber-900/40 to-amber-700/10", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80" },
  { icon: Heart, label: "Sistema de Oración", desc: "Únete a la red de intercesión de NDFM y presenta tus peticiones.", href: "/oracion", color: "from-rose-900/40 to-rose-700/10", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { icon: Star, label: "Testimonios Escritos", desc: "Lee y comparte historias de lo que Dios está haciendo en nuestra comunidad.", href: "/testimonios", color: "from-yellow-900/40 to-yellow-700/10", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { icon: Video, label: "Testimonios Multimedia", desc: "Muro de testimonios en video con historias reales de transformación.", href: "/testimonios-multimedia", color: "from-purple-900/40 to-purple-700/10", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
  { icon: Users, label: "Nuevos — Onboarding", desc: "¿Eres nuevo en NDFM? Conoce los pasos para conectarte a la familia.", href: "/onboarding", color: "from-blue-900/40 to-blue-700/10", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
];

export default function ComunidadHub() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">COMUNIDAD</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Hub de Comunidad</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Conéctate, ora, testifica y crece junto a la familia de Nación de Fe Michigan.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {SECTIONS.map(s => {
            const Icon = s.icon;
            return (
              <Link key={s.label} to={s.href} className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300">
                <div className="relative h-[180px] overflow-hidden">
                  <img src={s.image} alt={s.label} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.6)]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Icon size={40} className="text-ndfm-gold/80" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-serif font-bold text-white text-[20px] mb-2">{s.label}</h3>
                  <p className="font-serif text-white/55 text-[14px] leading-relaxed mb-4">{s.desc}</p>
                  <span className="font-sans text-[12px] font-semibold text-ndfm-gold">Explorar →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
      <Footer />
    </div>
  );
}