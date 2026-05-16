import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ChevronRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import NavModalSubSheet from "./NavModalSubSheet";

/*
 * NavModal — premium iOS-style bottom sheet with stacked sub-sheet navigation.
 * Main list sits as base layer; sub-sheet slides over it (no unmount flicker).
 */

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const location = useLocation();
  const savedScrollY = useRef(0);
  const [activeItem, setActiveItem] = useState(null);

  /* Reset sub-sheet when modal closes */
  useEffect(() => {
    if (!isOpen) {
      // Small delay so exit animation completes before reset
      const t = setTimeout(() => setActiveItem(null), 250);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  /* Escape key — back or close */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") {
        if (activeItem) setActiveItem(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose, activeItem]);

  /* iOS scroll lock */
  useEffect(() => {
    if (!isOpen) return;
    savedScrollY.current = window.scrollY;
    const body = document.body;
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY.current}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.overflow = "hidden";
    return () => {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.overflow = "";
      window.scrollTo(0, savedScrollY.current);
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && items && (
        <>
          {/* Backdrop */}
          <motion.div
            key="nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100]"
            style={{
              background: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(16px) saturate(180%)",
              WebkitBackdropFilter: "blur(16px) saturate(180%)",
            }}
            onClick={() => { if (activeItem) setActiveItem(null); else onClose(); }}
          />

          {/* Sheet container */}
          <motion.div
            key="nav-sheet"
            initial={{ opacity: 0, y: 80, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.98 }}
            transition={{ type: "spring", damping: 30, stiffness: 320, mass: 0.6 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[101] bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-full md:w-[560px] md:rounded-2xl overflow-hidden"
            style={{
              maxHeight: "min(88vh, 700px)",
              height: "min(84vh, 660px)",
              borderRadius: "24px 24px 0 0",
              background: "linear-gradient(180deg, #1E1B18 0%, #131210 100%)",
              boxShadow: "0 -8px 60px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(209,171,92,0.12)",
            }}
          >
            {/* Fixed height container — sub-sheet stacks OVER main list */}
            <div className="relative w-full h-full overflow-hidden">

              {/* ── Main list (always mounted when modal is open) ── */}
              <div className="absolute inset-0 flex flex-col">
                {/* Drag handle */}
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                  <div className="w-10 h-[5px] rounded-full bg-white/12" />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between px-5 pb-3 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl overflow-hidden ring-1 ring-ndfm-gold/20 shrink-0">
                      <img
                        src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                        alt="NDFM" className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-sans text-[12px] font-black tracking-[2.5px] text-white/90 uppercase leading-none">{label}</p>
                      <p className="font-sans text-[9px] text-ndfm-gold/40 tracking-wider mt-1">Nación de Fe Michigan</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                    style={{ background: "rgba(255,255,255,0.06)", minHeight: 44, minWidth: 44 }}
                  >
                    <X size={16} className="text-white/45" />
                  </button>
                </div>

                {/* Scrollable list */}
                <div
                  className="flex-1 overflow-y-auto px-4 pb-8"
                  style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain", paddingBottom: "calc(28px + env(safe-area-inset-bottom))" }}
                >
                  {/* Hero banner */}
                  {heroImage && (
                    <div className="relative rounded-2xl overflow-hidden mb-4">
                      <img
                        src={heroImage}
                        alt=""
                        className="w-full h-[140px] object-cover"
                        style={{ filter: "brightness(0.22) saturate(0.6)" }}
                      />
                      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #131210 0%, rgba(19,18,16,0.25) 55%, transparent 100%)" }} />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="font-serif font-black text-white text-[20px] leading-tight drop-shadow-lg">{getHeroTitle(label)}</p>
                        <p className="font-sans text-[11px] text-white/40 mt-1">{getHeroSubtitle(label)}</p>
                      </div>
                    </div>
                  )}

                  {/* Item rows */}
                  <div className="space-y-1.5">
                    {items.map((item) => {
                      if (item.type === "section") return null;
                      const active = location.pathname === (item.href || "").split("?")[0];
                      return (
                        <button
                          key={`${item.label}-${item.href}`}
                          onClick={() => setActiveItem(item)}
                          className="w-full text-left rounded-xl px-4 py-3.5 flex items-center gap-3.5 active:scale-[0.98] transition-all duration-150"
                          style={{
                            WebkitTapHighlightColor: "transparent",
                            minHeight: 54,
                            background: active ? "rgba(209,171,92,0.08)" : "rgba(255,255,255,0.02)",
                            border: active ? "1px solid rgba(209,171,92,0.22)" : "1px solid rgba(255,255,255,0.04)",
                          }}
                        >
                          {item.image && (
                            <img
                              src={item.image}
                              alt=""
                              className="w-12 h-12 rounded-xl object-cover shrink-0"
                              style={{ filter: "brightness(0.5) saturate(0.7)" }}
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className={`font-sans font-semibold text-[14px] leading-snug truncate ${active ? "text-ndfm-gold" : "text-white/85"}`}>
                              {item.label}
                            </p>
                          </div>
                          <ChevronRight size={15} className={active ? "text-ndfm-gold/50" : "text-white/15"} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ── Sub-sheet overlay (slides over the list) ── */}
              <AnimatePresence>
                {activeItem && (
                  <NavModalSubSheet
                    key={`sub-${activeItem.href}-${activeItem.label}`}
                    item={activeItem}
                    onBack={() => setActiveItem(null)}
                    onClose={onClose}
                  />
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Title helpers ── */
function getHeroTitle(label) {
  const m = {
    "Inicio": "Bienvenido a NDFM", "Red Apostólica FCD": "Red Ap. FCD", "Red Apostólica UCDH": "Red Ap. UCDH",
    "Planes de Lectura": "Lectura Guiada", "Media": "Mensajes y Media", "Próximos Eventos": "Eventos y Escuelas",
    "Ministerios": "Descubre tu llamado", "Discipulados": "Crece cada día", "Próximos Pasos": "Tu camino en NDFM",
    "Notas": "Tus Notas Espirituales", "Sembrar": "Generosidad que Transforma", "Chat": "Conversa y comparte",
    "Comunidad": "Nuestra comunidad", "Datos Compartidos": "Datos del equipo", "Tareas": "Gestión de tareas",
    "Celebración Semanal": "Planificación del servicio", "La Biblia": "La Palabra de Dios", "Oración": "Conecta en oración",
    "Planea Tu Visita": "Visita NDFM", "Devocional": "Devocionales diarios",
  };
  return m[label] || label;
}

function getHeroSubtitle(label) {
  const m = {
    "Inicio": "Tu iglesia, un toque de distancia", "Red Apostólica FCD": "Fuente de Cielos Abiertos",
    "Red Apostólica UCDH": "Una Casa de Hijos", "Planes de Lectura": "Lee la Biblia con propósito",
    "Media": "Predicaciones, series y podcasts", "Próximos Eventos": "Escuelas, fellowship, eventos especiales",
    "Ministerios": "Cada persona tiene un propósito", "Discipulados": "Devocionales, rutas y retos",
    "Próximos Pasos": "Onboarding, mentoría y más", "Notas": "Captura lo que Dios te habla",
    "Sembrar": "Diezmos, ofrendas y proyectos", "Chat": "Chat, muro de fe y testimonios",
    "Comunidad": "Oración, noticias y directorio", "Datos Compartidos": "Recursos compartidos del equipo",
    "Tareas": "Pendientes y asignaciones", "Celebración Semanal": "Planificador, A/V, producción",
    "La Biblia": "Explora por libros", "Oración": "Muro, círculos y peticiones",
    "Planea Tu Visita": "Tu primera vez en NDFM", "Devocional": "Alimenta tu fe cada día",
  };
  return m[label] || "";
}