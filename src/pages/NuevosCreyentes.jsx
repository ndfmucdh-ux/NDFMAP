import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Compass, BookOpen, Heart, Navigation, ArrowRight, UserPlus, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const STEPS = [
  { num: "01", title: "Conoce la Palabra", desc: "La Biblia es el manual de vida que el Padre nos dejó. Te recomendamos comenzar leyendo el libro de San Juan.", icon: BookOpen, action: "Comenzar Lectura", link: "/biblia?book=43&chapter=1", hint: "San Juan 1" },
  { num: "02", title: "Aprende a Orar", desc: "Orar es hablar con el Padre. Agradece, pide perdón y entrega tus preocupaciones con un corazón sincero.", icon: Heart, action: "Ver Devocionales", link: "/devocionales", hint: "Conecta a Diario" },
  { num: "03", title: "Congrégate", desc: "No fuiste diseñado para caminar solo. La iglesia es tu nueva familia espiritual. Te esperamos.", icon: Navigation, action: "Ver Horarios", link: "/calendario", hint: "Somos Familia" },
  { num: "04", title: "Conéctate con un Mentor", desc: "Permítenos acompañarte. Nuestros mentores están listos para guiarte en tus primeros pasos de fe y resolver tus dudas.", icon: UserPlus, action: "Buscar un Mentor", link: "/primeros-pasos-hub", hint: "Crecimiento" },
];

export default function NuevosCreyentes() {
  const navigate = useNavigate();

  return (
    <div className="bg-ndfm-dark min-h-screen overflow-hidden">
      <Nav />
      
      {/* Hero Section */}
      <div className="relative pt-32 pb-24 px-6 lg:px-20 text-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <motion.img 
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.2 }}
            transition={{ duration: 1.5 }}
            src="https://images.unsplash.com/photo-1511895426328-dc8714191011?w=1800&q=80" 
            alt="Creyentes" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark via-[rgba(15,13,11,0.85)] to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto">
          <div className="mb-6"><BackButton /></div>
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <span className="inline-block bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/20 font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2.5 rounded-full mb-6">TUS PRIMEROS PASOS</span>
            <h1 className="font-serif font-black text-white mb-6" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1.05 }}>
              Bienvenido a<br /><em className="text-ndfm-gold not-italic relative inline-block">La Familia<svg className="absolute -bottom-2 left-0 w-full h-3 text-ndfm-gold/40" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" strokeLinecap="round"/></svg></em>
            </h1>
            <p className="font-serif text-white/70 text-[18px] md:text-[22px] leading-relaxed max-w-[600px] mx-auto">
              Has tomado la mejor decisión de tu vida. Ahora queremos acompañarte a descubrir tu nueva identidad en el Padre.
            </p>
          </motion.div>
        </div>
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