import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Compass, BookOpen, Heart, Navigation, ArrowRight, UserPlus, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import MinistryBadges from "../components/ministry/MinistryBadges";

const STEPS = [
  { num: "01", title: "Conoce la Palabra", desc: "La Biblia es el manual de vida que el Padre nos dejó. Te recomendamos comenzar leyendo el libro de San Juan.", icon: BookOpen, action: "Comenzar Lectura", link: "/biblia?book=43&chapter=1", hint: "San Juan 1" },
  { num: "02", title: "Aprende a Orar", desc: "Orar es hablar con el Padre. Agradece, pide perdón y entrega tus preocupaciones con un corazón sincero.", icon: Heart, action: "Ver Devocionales", link: "/devocionales", hint: "Conecta a Diario" },
  { num: "03", title: "Congrégate", desc: "No fuiste diseñado para caminar solo. La iglesia es tu nueva familia espiritual. Te esperamos.", icon: Navigation, action: "Ver Horarios", link: "/calendario", hint: "Somos Familia" },
  { num: "04", title: "Conéctate con un Mentor", desc: "Permítenos acompañarte. Nuestros mentores están listos para guiarte en tus primeros pasos de fe y resolver tus dudas.", icon: UserPlus, action: "Buscar un Mentor", link: "/mentoria", hint: "Crecimiento" },
  { num: "05", title: "Fundamentos de la Fe", desc: "Da tus primeros pasos de discipulado con las clases de Fundamentos y edifica tu vida sobre las Sagradas Escrituras.", icon: BookOpen, action: "Ir a Fundamentos", link: "/clases-discipulado", hint: "Discipulado" },
];

export default function NuevosCreyentes() {
  const navigate = useNavigate();

  return (
    <div className="bg-ndfm-dark min-h-screen overflow-hidden">
      <Nav />
      <MobileHeader title="Primeros Pasos" />
      
      {/* Hero Section */}
      <div className="legacy-page-hero relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="nuevos-creyentes"
          icon={Star}
          defaultTag="TUS PRIMEROS PASOS"
          defaultTitle="Bienvenido a La Familia"
          defaultSubtitle="Has tomado la mejor decisión de tu vida. Ahora queremos acompañarte a descubrir tu nueva identidad en el Padre."
          defaultImage="https://images.unsplash.com/photo-1511895426328-dc8714191011?w=1800&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1300px] mx-auto relative z-10 space-y-4">
        <MinistryDailyQuest
          ministryId="nuevos-creyentes"
          questTitle="Paso de Fe"
          questDescription="Lee San Juan capítulo 1 y reflexiona sobre tu nueva identidad"
          xpReward={25}
        />
        <MinistryBadges ministryType="kids" />
      </div>
      <div className="pb-24 px-6 lg:px-20 max-w-[1300px] mx-auto relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Steps Timeline */}
          <div className="lg:col-span-8 lg:col-start-3">
            <h2 className="font-serif font-bold text-white text-[32px] mb-12 flex items-center justify-center gap-4">
              <Star className="text-ndfm-gold" size={32} /> El Camino de la Fe
            </h2>
            <div className="space-y-10 relative">
              <div className="absolute left-[2rem] top-8 bottom-8 w-1 bg-gradient-to-b from-ndfm-gold via-ndfm-gold/20 to-transparent hidden md:block rounded-full" />
              {STEPS.map((s, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: i * 0.15, type: "spring", stiffness: 100 }}
                  key={s.num} 
                  className="relative flex flex-col md:flex-row gap-6 md:gap-8 group"
                >
                  <div className="flex-shrink-0 w-16 h-16 rounded-full bg-ndfm-dark border-2 border-ndfm-gold flex items-center justify-center font-serif font-black text-ndfm-gold text-[20px] group-hover:bg-ndfm-gold group-hover:text-ndfm-dark transition-all duration-500 relative z-10 shadow-[0_0_20px_rgba(209,171,92,0.2)] group-hover:shadow-[0_0_30px_rgba(209,171,92,0.5)]">
                    {s.num}
                  </div>
                  <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-[2rem] p-8 flex-1 group-hover:border-[rgba(209,171,92,0.5)] group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-500 relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
                    <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-ndfm-gold/5 transition-colors duration-500">
                      <s.icon size={120} />
                    </div>
                    <div className="relative z-10 flex-1">
                      <span className="font-sans text-ndfm-gold font-bold text-[10px] uppercase tracking-wider mb-2 block">{s.hint}</span>
                      <h3 className="font-serif font-bold text-white text-[24px] mb-3 group-hover:text-ndfm-gold transition-colors">{s.title}</h3>
                      <p className="font-serif text-white/60 text-[16px] leading-relaxed mb-6">{s.desc}</p>
                      <button onClick={() => { navigate(s.link); window.scrollTo(0,0); }} className="flex items-center gap-2 font-sans font-bold text-[12px] uppercase tracking-wider text-ndfm-gold hover:text-white transition-colors bg-ndfm-gold/10 hover:bg-ndfm-gold/20 px-5 py-2.5 rounded-full w-fit">
                        {s.action} <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
      <Footer />
    </div>
  );
}