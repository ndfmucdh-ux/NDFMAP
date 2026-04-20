import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Heart, Music, Users, Camera, Home, Shield, Award } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";

const AREAS = [
  { id: "adoracion", title: "Adoración", desc: "Músicos, cantantes y técnicos de sonido.", icon: Music, color: "text-purple-400", bg: "bg-purple-400/10" },
  { id: "ujieres", title: "Ujieres y Hospitalidad", desc: "El primer rostro que da la bienvenida a NDFM.", icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
  { id: "superkids", title: "SuperKids", desc: "Maestros y auxiliares del ministerio infantil.", icon: Heart, color: "text-rose-400", bg: "bg-rose-400/10" },
  { id: "transmision", title: "Transmisión y Medios", desc: "Cámara, streaming, pantallas y redes sociales.", icon: Camera, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  { id: "casas", title: "Casas de Vida", desc: "Líderes y anfitriones de grupos pequeños.", icon: Home, color: "text-amber-400", bg: "bg-amber-400/10" },
  { id: "oracion", title: "Oración e Intercesión", desc: "Equipo de cobertura espiritual y respuesta a peticiones.", icon: Shield, color: "text-indigo-400", bg: "bg-indigo-400/10" },
];

import { useNavigate } from "react-router-dom";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryBadges from "../components/ministry/MinistryBadges";

export default function Voluntarios() {
  const navigate = useNavigate();
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Voluntarios" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="voluntarios"
          icon={Award}
          defaultTag="SERVICIO"
          defaultTitle="Voluntarios"
          defaultSubtitle="Servir es una expresión de quiénes somos como hijos del Padre."
          defaultImage="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="text-center max-w-[800px] mx-auto mb-16">
          <Award size={48} className="text-ndfm-gold mx-auto mb-6" />
          <h2 className="font-serif font-bold text-white text-[32px] mb-4">Un Liderazgo de Excelencia</h2>
          <p className="font-sans text-white/60 text-[15px] leading-relaxed">
            Nuestro equipo de voluntarios es la columna vertebral de NDFM. Al servir, no solo ayudas a otros a conectarse con el Padre, sino que desarrollas tus propios dones, sumas puntos de fe en tu perfil y desbloqueas medallas de reconocimiento.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {AREAS.map((a, i) => (
            <div key={a.id} onClick={() => { navigate(`/panel-voluntarios?team=${a.title}`); window.scrollTo({top:0}); }} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-3xl p-8 hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_10px_30px_rgba(209,171,92,0.1)] transition-all duration-300 group cursor-pointer relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-32 h-32 ${a.bg} rounded-full blur-[60px] opacity-0 group-hover:opacity-60 transition-opacity`} />
              <div className={`w-14 h-14 rounded-2xl ${a.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10`}>
                <a.icon size={24} className={a.color} />
              </div>
              <h3 className="font-serif font-bold text-white text-[20px] mb-3 relative z-10 flex items-center justify-between">
                {a.title} <span className="font-sans text-[12px] text-white/30 group-hover:text-ndfm-gold transition-colors">Directorio →</span>
              </h3>
              <p className="font-sans text-white/50 text-[14px] leading-relaxed relative z-10">{a.desc}</p>
            </div>
          ))}
        </div>

        <div className="relative bg-gradient-to-br from-ndfm-surface to-[#1F1C18] border border-[rgba(209,171,92,0.3)] rounded-3xl p-10 lg:p-14 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-ndfm-gold/10 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="flex-1 text-center md:text-left">
              <span className="inline-block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ÚNETE AL EQUIPO</span>
              <h3 className="font-serif font-black text-white text-[32px] mb-4">Inicia tu proceso de servicio</h3>
              <p className="font-sans text-white/65 text-[15px] mb-6 max-w-[500px]">
                Te guiaremos paso a paso para encontrar el área donde tus dones puedan brillar. Completa el onboarding y nuestro equipo pastoral se pondrá en contacto contigo.
              </p>
              <a href="/onboarding" className="inline-flex bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-105 transition-all">
                Comenzar Onboarding →
              </a>
            </div>
            <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-center gap-4 bg-black/30 p-6 rounded-3xl border border-white/5">
              <p className="font-sans text-[11px] text-white/40 uppercase tracking-widest font-bold">Beneficios</p>
              <ul className="space-y-3 font-sans text-[13px] text-white/70">
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-ndfm-gold rounded-full" /> Entrenamiento exclusivo</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-ndfm-gold rounded-full" /> Medallas en tu Perfil</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-ndfm-gold rounded-full" /> Comunidad íntima</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-ndfm-gold rounded-full" /> Crecimiento Espiritual</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
        <div className="mt-12 px-6 lg:px-20 max-w-[1200px] mx-auto space-y-4 pb-8">
          <MinistryDailyQuest
            ministryId="voluntarios"
            questTitle="Servicio del Día"
            questDescription="Confirma tu turno de servicio y ora por tu equipo"
            xpReward={30}
          />
          <MinistryBadges ministryType="youth" />
        </div>
      <Footer />
    </div>
  );
}