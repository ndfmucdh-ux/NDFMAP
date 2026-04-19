import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, BookOpen, MessageCircle, Users, Heart, Calendar, User, Map, Award, Play, Flame, Sparkles, Home, Edit2, Upload, X, Rocket, CheckCircle } from "lucide-react";
import Nav from "../components/Nav";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import AiImageGenerator from "../components/AiImageGenerator";
import TourStepCard from "../components/tour/TourStepCard";
import TourSidebar from "../components/tour/TourSidebar";
import TourProgressDots from "../components/tour/TourProgressDots";

const TOUR_STEPS = [
  {
    id: "welcome", icon: Sparkles, title: "Bienvenido a NDFM", subtitle: "Tu iglesia digital",
    description: "Descubre todo lo que Nación de Fe Michigan tiene para ti. Esta guía interactiva te llevará por las secciones más importantes de la app.",
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
    gradient: "from-ndfm-gold to-amber-600", action: null,
  },
  {
    id: "profile", icon: User, title: "Tu Perfil", subtitle: "Tu identidad en la comunidad",
    description: "Personaliza tu avatar, registra a tu familia, consulta tus Puntos de Fe, tus badges y descargas.",
    image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1200&q=80",
    gradient: "from-blue-500 to-indigo-600", action: { label: "Ir a Mi Perfil", href: "/perfil" },
    tips: ["Sube una foto de perfil para que te reconozcan", "Registra a tus hijos para el check-in de SuperKids", "Revisa tus badges y certificados ganados"],
  },
  {
    id: "biblia", icon: BookOpen, title: "Biblia Interactiva", subtitle: "La Palabra al alcance de tu mano",
    description: "Lee en más de 10 traducciones, resalta versículos, toma notas personales y guarda favoritos.",
    image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1200&q=80",
    gradient: "from-amber-600 to-orange-700", action: { label: "Abrir Biblia", href: "/biblia" },
    tips: ["Mantén presionado un versículo para compartirlo", "Usa los colores de resaltado para organizar temas"],
  },
  {
    id: "devocionales", icon: Flame, title: "Devocionales Diarios", subtitle: "Alimento espiritual cada día",
    description: "Cada día un nuevo devocional con reflexiones profundas, versículos y aplicaciones prácticas.",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=1200&q=80",
    gradient: "from-orange-500 to-red-600", action: { label: "Ver Devocionales", href: "/devocionales" },
    tips: ["Suscríbete para recibir notificaciones de nuevos devocionales", "Marca tus favoritos para releerlos"],
  },
  {
    id: "comunidad", icon: MessageCircle, title: "Chat Comunitario", subtitle: "Conversaciones en tiempo real",
    description: "Únete a canales temáticos: oración, discipulado, eventos, jóvenes y más.",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80",
    gradient: "from-sky-500 to-blue-600", action: { label: "Entrar al Chat", href: "/chat" },
    tips: ["Usa @nombre para mencionar a alguien", "Comparte fotos directamente en la conversación"],
  },
  {
    id: "casas", icon: Home, title: "Casas de Vida", subtitle: "Grupos pequeños",
    description: "Encuentra un grupo cerca de tu zona. Las Casas de Vida son donde el discipulado real sucede.",
    image: "https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?w=1200&q=80",
    gradient: "from-emerald-500 to-teal-600", action: { label: "Explorar Casas", href: "/casas-de-vida" },
    tips: ["Usa el mapa interactivo para encontrar la más cercana", "Solicita unirte y el líder te contactará"],
  },
  {
    id: "oracion", icon: Heart, title: "Sistema de Oración", subtitle: "Ora y sé orado",
    description: "Comparte peticiones de oración, únete a círculos de intercesión y lleva un registro.",
    image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&q=80",
    gradient: "from-purple-500 to-violet-600", action: { label: "Ir a Oración", href: "/oracion" },
    tips: ["Marca cuando Dios responda tu oración", "Tus peticiones pueden ser anónimas"],
  },
  {
    id: "eventos", icon: Calendar, title: "Eventos y Calendario", subtitle: "No te pierdas nada",
    description: "Consulta todos los eventos, regístrate con un toque y recibe recordatorios.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
    gradient: "from-pink-500 to-rose-600", action: { label: "Ver Calendario", href: "/calendario" },
    tips: ["Registra tu asistencia con el QR en cada evento", "Gana puntos y racha por asistir"],
  },
  {
    id: "rutas", icon: Map, title: "Rutas de Aprendizaje", subtitle: "Tu camino de discipulado",
    description: "Sigue rutas estructuradas de crecimiento espiritual con certificados al completar.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1200&q=80",
    gradient: "from-indigo-500 to-purple-600", action: { label: "Explorar Rutas", href: "/rutas" },
    tips: ["Completa los pasos en orden para desbloquear el siguiente", "Cada paso te da Puntos de Fe"],
  },
  {
    id: "puntos", icon: Award, title: "Puntos de Fe", subtitle: "Gamificación espiritual",
    description: "Gana puntos leyendo la Biblia, asistiendo a eventos, completando rutas y participando.",
    image: "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=1200&q=80",
    gradient: "from-yellow-500 to-amber-600", action: null,
    tips: ["Biblia: +5 pts por capítulo", "Eventos: +10 pts por check-in", "Rutas: +10-50 pts por paso"],
  },
  {
    id: "envivo", icon: Play, title: "Transmisión En Vivo", subtitle: "Domingos 11:00 AM",
    description: "Mira los servicios en vivo desde cualquier parte y revive mensajes anteriores.",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1200&q=80",
    gradient: "from-red-500 to-rose-600", action: { label: "Ver En Vivo", href: "/transmision" },
    tips: ["Activa notificaciones para no perderte ningún servicio", "Comparte el enlace en tus redes"],
  },
];

export default function VirtualTour() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [currentStep, setCurrentStep] = useState(() => {
    const saved = localStorage.getItem("ndfm_tour_step");
    return saved ? Math.min(parseInt(saved) || 0, TOUR_STEPS.length - 1) : 0;
  });
  const [direction, setDirection] = useState(1);
  const [customImages, setCustomImages] = useState({});
  const [editingStep, setEditingStep] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [completedSteps, setCompletedSteps] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ndfm_tour_visited") || "[]"); } catch { return []; }
  });

  const isFirstTime = user && !user.tour_completed;

  useEffect(() => {
    localStorage.setItem("ndfm_tour_step", String(currentStep));
    // Track visited steps
    if (!completedSteps.includes(currentStep)) {
      const updated = [...completedSteps, currentStep];
      setCompletedSteps(updated);
      localStorage.setItem("ndfm_tour_visited", JSON.stringify(updated));
    }
  }, [currentStep]);

  useEffect(() => {
    base44.entities.PageSetting.filter({ page_id: "virtual_tour_images" }).then(res => {
      if (res.length > 0 && res[0].data) {
        try { setCustomImages(JSON.parse(res[0].data) || {}); } catch {}
      }
    }).catch(() => {});
  }, []);

  const saveCustomImages = async (newImages) => {
    setCustomImages(newImages);
    const existing = await base44.entities.PageSetting.filter({ page_id: "virtual_tour_images" });
    const payload = { page_id: "virtual_tour_images", data: JSON.stringify(newImages) };
    if (existing.length > 0) await base44.entities.PageSetting.update(existing[0].id, payload);
    else await base44.entities.PageSetting.create(payload);
  };

  const goTo = useCallback((idx) => {
    setDirection(idx > currentStep ? 1 : -1);
    setCurrentStep(idx);
  }, [currentStep]);

  const goNext = () => { if (currentStep < TOUR_STEPS.length - 1) goTo(currentStep + 1); };
  const goPrev = () => { if (currentStep > 0) goTo(currentStep - 1); };

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") goNext();
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") goPrev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentStep]);

  // Swipe detection
  const [touchStart, setTouchStart] = useState(null);
  const handleTouchStart = (e) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goNext() : goPrev();
    }
    setTouchStart(null);
  };

  const handleFinishTour = async () => {
    if (user) {
      await base44.auth.updateMe({ tour_completed: true });
      localStorage.setItem(`tour_done_${user.email}`, "true");
    }
    localStorage.removeItem("ndfm_tour_step");
    localStorage.removeItem("ndfm_tour_visited");
    navigate("/", { replace: true });
    window.scrollTo(0, 0);
  };

  const step = TOUR_STEPS[currentStep];
  const isLast = currentStep === TOUR_STEPS.length - 1;
  const isFirst = currentStep === 0;
  const stepImage = customImages[step.id] || step.image;
  const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100;

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? 200 : -200, opacity: 0, scale: 0.96 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (dir) => ({ x: dir > 0 ? -200 : 200, opacity: 0, scale: 0.96 }),
  };

  return (
    <div className="bg-ndfm-dark fixed inset-0 flex flex-col overflow-hidden">
      {!isFirstTime && <Nav />}

      {/* Top bar with progress */}
      <div
        className="shrink-0 bg-ndfm-deeper/95 backdrop-blur-xl border-b border-white/6"
        style={{ paddingTop: isFirstTime ? 'env(safe-area-inset-top)' : 'calc(env(safe-area-inset-top) + 40px)' }}
      >
        <div className="max-w-[1200px] mx-auto px-4 py-2">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-3">
              <span className="font-sans text-[10px] font-black text-ndfm-gold uppercase tracking-[2px] flex items-center gap-1.5">
                {isFirstTime ? <><Sparkles size={11} /> CONFIGURACIÓN INICIAL</> : <><Rocket size={11} /> GUÍA VIRTUAL</>}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-sans text-[10px] text-white/30 font-bold">{currentStep + 1} de {TOUR_STEPS.length}</span>
              <div className="flex items-center gap-1">
                {TOUR_STEPS.map((_, i) => (
                  <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i === currentStep ? 'w-4 bg-ndfm-gold' : i < currentStep ? 'w-1.5 bg-ndfm-gold/40' : 'w-1.5 bg-white/10'}`} />
                ))}
              </div>
            </div>
          </div>
          {/* Full progress bar */}
          <div className="h-[3px] bg-white/6 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-ndfm-gold via-amber-400 to-ndfm-gold"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      {/* Main content area — sidebar + step content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop sidebar */}
        <TourSidebar steps={TOUR_STEPS} currentStep={currentStep} onSelect={goTo} />

        {/* Swipeable content */}
        <div
          className="flex-1 overflow-y-auto overflow-x-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="min-h-full"
            >
              {/* Admin edit button */}
              {isAdmin && (
                <div className="relative z-20">
                  <button
                    onClick={() => setEditingStep(step.id)}
                    className="absolute top-3 right-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full text-white font-sans text-[10px] font-bold flex items-center gap-1"
                  >
                    <Edit2 size={10} /> Editar Imagen
                  </button>
                </div>
              )}

              <TourStepCard
                step={step}
                stepImage={stepImage}
                onAction={() => {
                  if (step.action) {
                    localStorage.setItem("ndfm_tour_step", String(currentStep));
                    navigate(step.action.href);
                    window.scrollTo(0, 0);
                  }
                }}
              />

              {/* Quick jump grid on welcome step */}
              {step.id === "welcome" && (
                <div className="max-w-[800px] mx-auto px-5 pb-6">
                  <p className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-[2px] mb-3">Salta a cualquier sección</p>
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                    {TOUR_STEPS.slice(1).map((s, i) => {
                      const SIcon = s.icon;
                      const visited = completedSteps.includes(i + 1);
                      return (
                        <motion.button
                          key={s.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.05 }}
                          onClick={() => goTo(i + 1)}
                          className={`relative flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border transition-all active:scale-[0.96] ${
                            visited
                              ? 'bg-white/[0.04] border-ndfm-gold/20 hover:border-ndfm-gold/40'
                              : 'bg-white/[0.02] border-white/6 hover:border-white/15'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.gradient} flex items-center justify-center shadow-md`}>
                            <SIcon size={14} className="text-white" />
                          </div>
                          <span className="font-sans text-[9px] font-semibold text-white/50 text-center leading-tight">{s.title}</span>
                          {visited && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                              <CheckCircle size={10} className="text-white" />
                            </div>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Points info grid on puntos step */}
              {step.id === "puntos" && (
                <div className="max-w-[800px] mx-auto px-5 pb-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { label: "Lectura Bíblica", pts: "+5 pts/capítulo", icon: BookOpen, color: "from-amber-500/20 to-amber-600/5 border-amber-500/20" },
                      { label: "Asistencia", pts: "+10 pts/check-in", icon: Calendar, color: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/20" },
                      { label: "Devocional", pts: "+5 pts/día", icon: Flame, color: "from-orange-500/20 to-orange-600/5 border-orange-500/20" },
                      { label: "Rutas", pts: "+10-50 pts/paso", icon: Map, color: "from-indigo-500/20 to-indigo-600/5 border-indigo-500/20" },
                      { label: "Oración", pts: "+3 pts/petición", icon: Heart, color: "from-purple-500/20 to-purple-600/5 border-purple-500/20" },
                      { label: "Retos", pts: "+20 pts/reto", icon: Award, color: "from-rose-500/20 to-rose-600/5 border-rose-500/20" },
                    ].map((item, i) => {
                      const IIcon = item.icon;
                      return (
                        <motion.div
                          key={item.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 + i * 0.07 }}
                          className={`bg-gradient-to-br ${item.color} border rounded-xl p-3.5 flex items-center gap-3`}
                        >
                          <IIcon size={18} className="text-ndfm-gold shrink-0" />
                          <div>
                            <p className="font-sans text-[11px] font-bold text-white/80">{item.label}</p>
                            <p className="font-sans text-[10px] text-ndfm-gold font-bold">{item.pts}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom navigation */}
      <div
        className="shrink-0 bg-ndfm-deeper/95 backdrop-blur-xl border-t border-white/6 px-4 py-2"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 52px)' }}
      >
        <div className="max-w-[800px] mx-auto flex items-center justify-between gap-3">
          <button onClick={goPrev} disabled={isFirst}
            className="flex items-center gap-1 font-sans font-bold text-[12px] text-white/50 hover:text-white disabled:opacity-20 px-3 py-2.5 transition-colors">
            <ChevronLeft size={14} /> Anterior
          </button>

          <TourProgressDots total={TOUR_STEPS.length} current={currentStep} onSelect={goTo} />

          {isLast ? (
            <motion.button
              onClick={handleFinishTour}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold"
            >
              <Rocket size={14} /> {isFirstTime ? "¡Completar!" : "¡Explorar!"}
            </motion.button>
          ) : (
            <motion.button
              onClick={goNext}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold"
            >
              Siguiente <ChevronRight size={14} />
            </motion.button>
          )}

          {!isFirstTime ? (
            <button onClick={() => { navigate("/"); window.scrollTo(0, 0); }}
              className="font-sans text-[11px] text-white/30 hover:text-white/60 px-3 py-2.5 transition-colors">
              Saltar
            </button>
          ) : <div className="w-[50px]" />}
        </div>
      </div>

      {/* Admin Image Edit Modal */}
      {editingStep && isAdmin && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditingStep(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[420px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-white text-[18px]">Editar: {editingStep}</h3>
              <button onClick={() => setEditingStep(null)} className="text-white/50"><X size={18} /></button>
            </div>
            <label className="flex items-center justify-center gap-2 w-full bg-black/40 border border-white/20 rounded-xl py-3 cursor-pointer hover:bg-white/5 mb-3">
              {uploadingImg ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <><Upload size={16} className="text-ndfm-gold" /> <span className="font-sans text-[13px] font-bold text-white">Subir Imagen</span></>}
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0]; if (!file) return;
                setUploadingImg(true);
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                await saveCustomImages({ ...customImages, [editingStep]: file_url });
                setUploadingImg(false); setEditingStep(null);
              }} />
            </label>
            <AiImageGenerator onImageGenerated={async (url) => { await saveCustomImages({ ...customImages, [editingStep]: url }); setEditingStep(null); }} contextHint={`virtual tour: ${editingStep}`} />
          </div>
        </div>
      )}
    </div>
  );
}