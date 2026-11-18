import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import { Heart, Music, Users, Camera, Home, Shield, Award } from "lucide-react";

const AREAS = [
  { id: "adoracion", title: "Adoración", desc: "Músicos, cantantes y técnicos de sonido.", icon: Music, color: "text-purple-700", bg: "bg-purple-400/10" },
  { id: "ujieres", title: "Ujieres y Hospitalidad", desc: "El primer rostro que da la bienvenida a NDFM.", icon: Users, color: "text-blue-700", bg: "bg-blue-400/10" },
  { id: "superkids", title: "SuperKids", desc: "Maestros y auxiliares del ministerio infantil.", icon: Heart, color: "text-rose-700", bg: "bg-rose-400/10" },
  { id: "transmision", title: "Transmisión y Medios", desc: "Cámara, streaming, pantallas y redes sociales.", icon: Camera, color: "text-emerald-700", bg: "bg-emerald-400/10" },
  { id: "casas", title: "Casas de Vida", desc: "Líderes y anfitriones de grupos pequeños.", icon: Home, color: "text-amber-700", bg: "bg-amber-400/10" },
  { id: "oracion", title: "Oración e Intercesión", desc: "Equipo de cobertura espiritual y respuesta a peticiones.", icon: Shield, color: "text-indigo-700", bg: "bg-indigo-400/10" },
];

import { useNavigate } from "react-router-dom";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryBadges from "../components/ministry/MinistryBadges";

export default function Voluntarios() {
  const navigate = useNavigate();
  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <PageHero
        pageId="voluntarios" icon={Award} tag="SERVICIO" title="Voluntarios"
        subtitle="Servir es una expresión de quiénes somos como hijos del Padre."
        image="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80"
        mobileTitle="Voluntarios"
      />
      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="text-center max-w-[800px] mx-auto mb-16">
          <Award size={48} className="text-calm-sage mx-auto mb-6" />
          <h2 className="font-serif font-bold text-calm-ink text-[32px] mb-4">Un Liderazgo de Excelencia</h2>
          <p className="font-sans text-calm-muted text-[15px] leading-relaxed">
            Nuestro equipo de voluntarios es la columna vertebral de NDFM. Al servir, no solo ayudas a otros a conectarse con el Padre, sino que desarrollas tus propios dones en comunidad.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {AREAS.map((a, i) => (
            <div key={a.id} onClick={() => { navigate(`/panel-voluntarios?team=${a.title}`); window.scrollTo({top:0}); }} className="bg-calm-paper border border-calm-line rounded-3xl p-8 hover:border-calm-sage hover:shadow-lg transition-all duration-300 group cursor-pointer relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-32 h-32 ${a.bg} rounded-full blur-[60px] opacity-0 group-hover:opacity-60 transition-opacity`} />
              <div className={`w-14 h-14 rounded-2xl ${a.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10`}>
                <a.icon size={24} className={a.color} />
              </div>
              <h3 className="font-serif font-bold text-calm-ink text-[20px] mb-3 relative z-10 flex items-center justify-between">
                {a.title} <span className="font-sans text-[12px] text-calm-muted group-hover:text-calm-sage transition-colors">Directorio →</span>
              </h3>
              <p className="font-sans text-calm-muted text-[14px] leading-relaxed relative z-10">{a.desc}</p>
            </div>
          ))}
        </div>

        <div className="relative bg-gradient-to-br from-calm-paper to-calm-sand border border-calm-line rounded-3xl p-10 lg:p-14 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-calm-sage/10 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="flex-1 text-center md:text-left">
              <span className="inline-block font-sans text-[10px] font-bold tracking-[3px] text-calm-sage uppercase mb-3">ÚNETE AL EQUIPO</span>
              <h3 className="font-serif font-black text-calm-ink text-[32px] mb-4">Inicia tu proceso de servicio</h3>
              <p className="font-sans text-calm-muted text-[15px] mb-6 max-w-[500px]">
                Te guiaremos paso a paso para encontrar el área donde tus dones puedan brillar. Completa el onboarding y nuestro equipo pastoral se pondrá en contacto contigo.
              </p>
              <a href="/onboarding" className="inline-flex bg-calm-sage text-calm-paper font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-lg hover:bg-calm-ink hover:scale-105 transition-all">
                Comenzar Onboarding →
              </a>
            </div>
            <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-center gap-4 bg-calm-sand/60 p-6 rounded-3xl border border-calm-line">
              <p className="font-sans text-[11px] text-calm-muted uppercase tracking-widest font-bold">Beneficios</p>
              <ul className="space-y-3 font-sans text-[13px] text-calm-muted">
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-calm-sage rounded-full" /> Entrenamiento exclusivo</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-calm-sage rounded-full" /> Comunidad íntima</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-calm-sage rounded-full" /> Crecimiento Espiritual</li>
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
    </div>
  );
}