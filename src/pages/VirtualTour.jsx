import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, BookOpen, MessageCircle, Users, Heart, Calendar, User, Map, Award, Play, Flame, CheckCircle, X, Sparkles, Home } from "lucide-react";
import Nav from "../components/Nav";

const TOUR_STEPS = [
  {
    id: "welcome",
    icon: Sparkles,
    title: "Bienvenido a NDFM",
    subtitle: "Tu iglesia digital",
    description: "Descubre todo lo que Nación de Fe Michigan tiene para ti. Esta guía interactiva te llevará por las secciones más importantes de la app.",
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
    gradient: "from-ndfm-gold to-amber-600",
    action: null,
  },
  {
    id: "profile",
    icon: User,
    title: "Tu Perfil",
    subtitle: "Tu identidad en la comunidad",
    description: "Personaliza tu avatar, registra a tu familia, consulta tus Puntos de Fe, tus badges y descargas. Aquí controlas tu experiencia completa.",
    image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1200&q=80",
    gradient: "from-blue-500 to-indigo-600",
    action: { label: "Ir a Mi Perfil", href: "/perfil" },
    tips: ["Sube una foto de perfil para que te reconozcan", "Registra a tus hijos para el check-in de SuperKids", "Revisa tus badges y certificados ganados"],
  },
  {
    id: "biblia",
    icon: BookOpen,
    title: "Biblia Interactiva",
    subtitle: "La Palabra al alcance de tu mano",
    description: "Lee en más de 10 traducciones, resalta versículos, toma notas personales, guarda favoritos y comparte con tu comunidad. Gana 5 puntos cada capítulo.",
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80",
    gradient: "from-amber-600 to-orange-700",
    action: { label: "Abrir Biblia", href: "/biblia" },
    tips: ["Mantén presionado un versículo para compartirlo", "Usa los colores de resaltado para organizar temas", "Tus notas se sincronizan en todos tus dispositivos"],
  },
  {
    id: "devocionales",
    icon: Flame,
    title: "Devocionales Diarios",
    subtitle: "Alimento espiritual cada día",
    description: "Cada día un nuevo devocional con reflexiones profundas, versículos y aplicaciones prácticas escritos por nuestro equipo pastoral.",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80",
    gradient: "from-orange-500 to-red-600",
    action: { label: "Ver Devocionales", href: "/devocionales" },
    tips: ["Suscríbete para recibir notificaciones de nuevos devocionales", "Comenta y comparte con otros miembros", "Marca tus favoritos para releerlos"],
  },
  {
    id: "comunidad",
    icon: MessageCircle,
    title: "Chat Comunitario",
    subtitle: "Conversaciones en tiempo real",
    description: "Únete a canales temáticos: oración, discipulado, eventos, jóvenes y más. Comparte imágenes, reacciona y conecta con tu familia espiritual.",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80",
    gradient: "from-sky-500 to-blue-600",
    action: { label: "Entrar al Chat", href: "/chat" },
    tips: ["Usa @nombre para mencionar a alguien", "Comparte fotos directamente en la conversación", "Reacciona con emojis a los mensajes"],
  },
  {
    id: "casas",
    icon: Home,
    title: "Casas de Vida",
    subtitle: "Grupos pequeños",
    description: "Encuentra un grupo cerca de tu zona. Las Casas de Vida son donde el discipulado real sucede: oración, estudio bíblico y comunidad auténtica.",
    image: "https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?w=1200&q=80",
    gradient: "from-emerald-500 to-teal-600",
    action: { label: "Explorar Casas", href: "/casas-de-vida" },
    tips: ["Usa el mapa interactivo para encontrar la más cercana", "Solicita unirte y el líder te contactará", "Cada casa tiene su propio horario y dinámica"],
  },
  {
    id: "oracion",
    icon: Heart,
    title: "Sistema de Oración",
    subtitle: "Ora y sé orado",
    description: "Comparte peticiones de oración, únete a círculos de intercesión y lleva un registro de las respuestas del Padre a tus oraciones.",
    image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&q=80",
    gradient: "from-purple-500 to-violet-600",
    action: { label: "Ir a Oración", href: "/oracion" },
    tips: ["Marca cuando Dios responda tu oración", "Únete a círculos temáticos de intercesión", "Tus peticiones pueden ser anónimas"],
  },
  {
    id: "eventos",
    icon: Calendar,
    title: "Eventos y Calendario",
    subtitle: "No te pierdas nada",
    description: "Consulta todos los eventos de la iglesia, regístrate con un toque y recibe recordatorios. Check-in con QR para ganar puntos de asistencia.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
    gradient: "from-pink-500 to-rose-600",
    action: { label: "Ver Calendario", href: "/calendario" },
    tips: ["Registra tu asistencia con el QR en cada evento", "Gana puntos y racha por asistir consecutivamente", "Invita amigos compartiendo el evento"],
  },
  {
    id: "rutas",
    icon: Map,
    title: "Rutas de Aprendizaje",
    subtitle: "Tu camino de discipulado",
    description: "Sigue rutas estructuradas de crecimiento espiritual. Desde fundamentos hasta liderazgo avanzado, con certificados al completar cada nivel.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1200&q=80",
    gradient: "from-indigo-500 to-purple-600",
    action: { label: "Explorar Rutas", href: "/rutas" },
    tips: ["Completa los pasos en orden para desbloquear el siguiente", "Descarga tu certificado al terminar una ruta", "Cada paso te da Puntos de Fe"],
  },
  {
    id: "puntos",
    icon: Award,
    title: "Puntos de Fe",
    subtitle: "Gamificación espiritual",
    description: "Gana puntos leyendo la Biblia, asistiendo a eventos, completando rutas y participando en la comunidad. Compite sana y divertidamente por la corona incorruptible.",
    image: "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=1200&q=80",
    gradient: "from-yellow-500 to-amber-600",
    action: null,
    tips: ["Biblia: +5 pts por capítulo leído", "Eventos: +10 pts por check-in", "Rutas: +10-50 pts por paso completado", "Racha: bonos diarios por consistencia"],
  },
  {
    id: "envivo",
    icon: Play,
    title: "Transmisión En Vivo",
    subtitle: "Domingos 11:00 AM",
    description: "Mira los servicios en vivo desde cualquier parte. Comparte reacciones, pide oración durante la transmisión y revive mensajes anteriores.",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1200&q=80",
    gradient: "from-red-500 to-rose-600",
    action: { label: "Ver En Vivo", href: "/transmision" },
    tips: ["Activa notificaciones para no perderte ningún servicio", "Comparte el enlace en tus redes sociales", "Los mensajes anteriores quedan disponibles siempre"],
  },
];

export default function VirtualTour() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const step = TOUR_STEPS[currentStep];
  const Icon = step.icon;
  const isLast = currentStep === TOUR_STEPS.length - 1;
  const isFirst = currentStep === 0;

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-[72px]" style={{ paddingTop: 'calc(72px + env(safe-area-inset-top))' }}>
        {/* Progress Bar */}
        <div className="sticky top-[72px] z-30 bg-ndfm-deeper/90 backdrop-blur-xl border-b border-white/6 px-6 py-3">
          <div className="max-w-[800px] mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">GUÍA VIRTUAL</span>
              <span className="font-sans text-[11px] text-white/40">{currentStep + 1} de {TOUR_STEPS.length}</span>
            </div>
            <div className="h-1 bg-white/8 rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-500 rounded-full" animate={{ width: `${((currentStep + 1) / TOUR_STEPS.length) * 100}%` }} transition={{ duration: 0.5 }} />
            </div>
            <div className="flex gap-1 mt-2 overflow-x-auto pb-1">
              {TOUR_STEPS.map((s, i) => (
                <button key={s.id} onClick={() => setCurrentStep(i)}
                  className={`shrink-0 px-2.5 py-1 rounded-full font-sans text-[9px] font-bold transition-all ${
                    i === currentStep ? "bg-ndfm-gold text-ndfm-dark" : i < currentStep ? "bg-green-500/15 text-green-400" : "bg-white/5 text-white/30"
                  }`}>
                  {i < currentStep ? <CheckCircle size={10} className="inline mr-0.5" /> : null}{s.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div key={step.id} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4, ease: "easeInOut" }}>
            {/* Hero Image */}
            <div className="relative h-[300px] md:h-[400px] overflow-hidden">
              <img src={step.image} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-ndfm-dark/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                <div className="max-w-[800px] mx-auto">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-lg mb-4`}>
                    <Icon size={24} className="text-white" />
                  </div>
                  <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-2">{step.subtitle}</p>
                  <h1 className="font-serif font-black text-white text-[32px] md:text-[48px] leading-tight">{step.title}</h1>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="max-w-[800px] mx-auto px-6 py-10 space-y-8">
              <p className="font-serif text-white/70 text-[17px] md:text-[19px] leading-relaxed">{step.description}</p>

              {step.tips && (
                <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6 md:p-8">
                  <h3 className="font-sans font-bold text-ndfm-gold text-[12px] uppercase tracking-[2px] mb-5 flex items-center gap-2">
                    <Sparkles size={14} /> CONSEJOS CLAVE
                  </h3>
                  <div className="space-y-3">
                    {step.tips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${step.gradient} flex items-center justify-center shrink-0 mt-0.5`}>
                          <span className="font-sans font-black text-white text-[11px]">{i + 1}</span>
                        </div>
                        <p className="font-sans text-[14px] text-white/60 leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step.action && (
                <button onClick={() => { navigate(step.action.href); window.scrollTo(0, 0); }}
                  className={`inline-flex items-center gap-2 bg-gradient-to-r ${step.gradient} text-white font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-lg hover:brightness-110 transition-all`}>
                  {step.action.label} <ChevronRight size={16} />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="sticky bottom-0 bg-ndfm-deeper/90 backdrop-blur-xl border-t border-white/6 p-4 z-30" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}>
          <div className="max-w-[800px] mx-auto flex items-center justify-between gap-4">
            <button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))} disabled={isFirst}
              className="flex items-center gap-2 font-sans font-bold text-[13px] text-white/50 hover:text-white disabled:opacity-20 transition-colors px-4 py-3">
              <ChevronLeft size={16} /> Anterior
            </button>
            {isLast ? (
              <button onClick={() => { navigate("/"); window.scrollTo(0, 0); }}
                className="flex-1 max-w-[300px] bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all text-center">
                ¡Comenzar a Explorar! 🚀
              </button>
            ) : (
              <button onClick={() => setCurrentStep(currentStep + 1)}
                className="flex-1 max-w-[300px] bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2">
                Siguiente <ChevronRight size={16} />
              </button>
            )}
            <button onClick={() => { navigate("/"); window.scrollTo(0, 0); }}
              className="font-sans text-[12px] text-white/30 hover:text-white/60 transition-colors px-4 py-3">
              Saltar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}