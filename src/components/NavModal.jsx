import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronRight, ChevronLeft, X, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/*
 * NavModal — Premium iOS-native sheet card.
 *
 * Fixes applied:
 *  ✓ Vertically centered on screen (never half off-screen)
 *  ✓ Wider on iPad (md:w-[580px])
 *  ✓ Elegant hero with gold gradient overlays
 *  ✓ Items open sub-modals with page descriptions
 *  ✓ position:fixed scroll-lock, overscroll-behavior:contain
 *  ✓ 44pt tap targets, safe-area padding
 */

/* ── Page descriptions for sub-modal detail cards ── */
const PAGE_DESCRIPTIONS = {
  "/virtual-tour": "Explora nuestras instalaciones y conoce cada espacio de adoración.",
  "/equipo-ministerial": "Conoce al equipo apostólico y ministerial de Nación de Fe.",
  "/directorio-talentos": "Descubre los talentos y dones de nuestra congregación.",
  "/red-fcd": "Centro de la Red Apostólica Fuente de Cielos Abiertos.",
  "/directorio-fcd": "Directorio completo de iglesias y líderes de la red FCD.",
  "/apostoles": "Ap. Rafael Mojica — Fundador de la Red FCD.",
  "/ap-claribel-mojica": "Ap. Claribel Mojica — Co-fundadora de la Red FCD.",
  "/red-ucdh": "Centro de la Red Apostólica Una Casa de Hijos.",
  "/ap-danny-soria": "Ap. Danny Soria — Fundador y líder de UCDH.",
  "/ap-damaris-soria": "Ap. Damaris Soria — Co-fundadora de UCDH.",
  "/planes-lectura": "Planes guiados para leer la Biblia con propósito.",
  "/blog-predicaciones": "Predicaciones recientes de nuestros pastores y apóstoles.",
  "/series-predicaciones": "Colecciones temáticas de series completas de predicación.",
  "/predicadores": "Perfiles y mensajes de cada predicador.",
  "/audio-sermones": "Escucha sermones en formato podcast y audio.",
  "/galeria": "Fotos y momentos especiales de nuestra iglesia.",
  "/transmision": "Servicios en vivo y transmisiones especiales.",
  "/categorias-eventos": "Explora eventos por categoría: escuelas, fellowship y más.",
  "/calendario": "Calendario completo de eventos y actividades.",
  "/checkin": "Check-in rápido mediante código QR para eventos.",
  "/superkids": "Ministerio de niños — SuperKids.",
  "/youthverse": "Ministerio de jóvenes — YouthVerse.",
  "/hijas-del-rey": "Ministerio de mujeres — Hijas del Rey.",
  "/hijos-del-rey": "Ministerio de hombres — Hijos del Rey.",
  "/matrimonios": "Ministerio de matrimonios — Influencia.",
  "/casas-de-vida": "Pequeños grupos de comunidad y discipulado.",
  "/casa-dashboard": "Dashboard de tu Casa de Vida.",
  "/voluntarios": "Únete como voluntario en nuestros ministerios.",
  "/panel-voluntarios": "Panel de gestión de voluntarios y turnos.",
  "/devocionales": "Devocionales diarios para alimentar tu fe.",
  "/rutas": "Rutas de aprendizaje paso a paso.",
  "/retos": "Retos espirituales para fortalecer tu caminar.",
  "/clases-discipulado": "Clases de discipulado estructuradas.",
  "/biblioteca": "Biblioteca multimedia de recursos y enseñanzas.",
  "/mis-descargas": "Tus recursos descargados para acceso offline.",
  "/primeros-pasos-hub": "Guía para dar tus primeros pasos en la fe.",
  "/onboarding": "Proceso de bienvenida para nuevos miembros.",
  "/nuevos-creyentes": "Recursos y comunidad para nuevos creyentes.",
  "/visita": "Planea tu visita a Nación de Fe.",
  "/mentoria": "Conecta con un mentor espiritual.",
  "/ministerio-mentores": "Programa de mentoría personalizada.",
  "/notas": "Tus notas espirituales y apuntes de sermones.",
  "/donaciones": "Diezmos, ofrendas y donaciones especiales.",
  "/sanctuary": "Tienda oficial de UCDH — Sanctuary Collective.",
  "/tienda-fcd": "Tienda oficial de la Red FCD.",
  "/mis-envios": "Rastrea el estado de tus pedidos.",
  "/chat": "Chat comunitario en tiempo real.",
  "/muro-de-fe": "Comparte tu fe con la comunidad.",
  "/testimonios": "Lee y comparte testimonios de vida.",
  "/suscripciones": "Administra tus suscripciones y membresías.",
  "/canal-oracion": "Canal de oración en tiempo real.",
  "/oracion": "Muro de oración — pide y ora por otros.",
  "/circulos-oracion": "Grupos de oración especializados.",
  "/noticias": "Noticias y anuncios de la iglesia.",
  "/directorio": "Directorio de miembros de la iglesia.",
  "/encuestas": "Participa en encuestas de la iglesia.",
  "/formularios": "Formularios de registro y solicitudes.",
  "/chat-pastoral": "Chat privado con el equipo pastoral.",
  "/testimonios-multimedia": "Testimonios en video y multimedia.",
  "/shared-data": "Datos y recursos compartidos del equipo.",
  "/tareas": "Gestiona tus tareas y pendientes.",
  "/lumina": "✦ Centro de comando de liderazgo con IA.",
  "/service-planner": "Planificador del servicio dominical.",
  "/av-team": "Panel del equipo de audio y video.",
  "/production-team": "Panel del equipo de producción.",
  "/floor-managers": "Panel de coordinadores de servicio.",
  "/biblia": "Lee y estudia la Biblia interactiva.",
  "/peticiones": "Envía y gestiona peticiones de oración.",
  "/mensajes-hub": "Centro de todos los mensajes y predicaciones.",
  "/ministerios-hub": "Explora todos los ministerios disponibles.",
  "/gather": "✦ Gather in Grace — evento especial.",
  "/sermones-ucdh": "Mensajes de la Red UCDH.",
  "/sermones-fcd": "Mensajes de la Red FCD.",
  "/multi-site-ucdh": "Sitios de la Red UCDH.",
  "/multi-site-fcd": "Sitios de la Red FCD.",
};

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const savedScrollY = useRef(0);
  const [subItem, setSubItem] = useState(null);

  const go = useCallback((href) => {
    onClose();
    setSubItem(null);
    setTimeout(() => {
      navigate(href);
      window.scrollTo({ top: 0 });
    }, 120);
  }, [onClose, navigate]);

  useEffect(() => {
    if (!isOpen) setSubItem(null);
  }, [isOpen]);

  /* Escape key */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") { subItem ? setSubItem(null) : onClose(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose, subItem]);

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

  /* Handle item click — if item has sub-items, open nested sub-modal;
     otherwise open a detail sub-card for that page */
  const handleItemClick = useCallback((item) => {
    if (item.type === "pill" && item.sub?.length > 0) {
      setSubItem({ type: "list", label: item.label, items: item.sub, image: item.image });
    } else {
      const desc = PAGE_DESCRIPTIONS[(item.href || "").split("?")[0]] || "";
      setSubItem({ type: "detail", label: item.label, href: item.href, image: item.image, description: desc });
    }
  }, []);

  return (
    <AnimatePresence>
      {isOpen && items && (
        <>
          {/* Backdrop */}
          <motion.div
            key="modal-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100]"
            style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.88) 100%)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
            onClick={() => { subItem ? setSubItem(null) : onClose(); }}
          />

          {/* ═══ Main Card — vertically centered ═══ */}
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 350, mass: 0.7 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[101] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-24px)] md:w-[580px] lg:w-[540px] overflow-hidden flex flex-col"
            style={{
              maxHeight: "min(88vh, 720px)",
              borderRadius: 24,
              background: "linear-gradient(180deg, #1E1B18 0%, #151311 100%)",
              boxShadow: "0 0 0 1px rgba(209,171,92,0.15), 0 32px 100px rgba(0,0,0,0.8), 0 0 60px rgba(209,171,92,0.06)",
            }}
          >
            {/* Gold accent line at top */}
            <div className="h-[2px] shrink-0" style={{ background: "linear-gradient(90deg, transparent, rgba(209,171,92,0.5), transparent)" }} />

            {/* Drag handle */}
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-10 h-[4px] rounded-full bg-white/10" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden ring-1 ring-ndfm-gold/25">
                  <img
                    src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                    alt="NDFM" className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-sans text-[13px] font-black tracking-[2.5px] text-white/90 uppercase leading-none">{label}</p>
                  <p className="font-sans text-[10px] text-ndfm-gold/40 tracking-wider mt-0.5">Nación de Fe Michigan</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                style={{ background: "rgba(255,255,255,0.06)", minHeight: 44, minWidth: 44 }}
              >
                <X size={16} className="text-white/50" />
              </button>
            </div>

            {/* Scrollable content */}
            <div
              className="flex-1 overflow-y-auto px-4 pb-5"
              style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
            >
              {/* Hero banner — bigger & more elegant */}
              {heroImage && (
                <div className="relative rounded-2xl overflow-hidden mb-4">
                  <img src={heroImage} alt="" className="w-full h-[140px] md:h-[180px] object-cover" style={{ filter: "brightness(0.25) saturate(0.7)" }} />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(209,171,92,0.12) 0%, transparent 50%), linear-gradient(to top, #151311 0%, rgba(21,19,17,0.4) 50%, transparent 100%)" }} />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="font-serif font-black text-white text-[22px] md:text-[26px] leading-tight drop-shadow-lg">{getHeroTitle(label)}</p>
                    <p className="font-sans text-[12px] text-white/50 mt-1 leading-snug">{getHeroSubtitle(label)}</p>
                  </div>
                  {/* Gold shimmer bottom edge */}
                  <div className="absolute bottom-0 left-0 right-0 h-[1px]" style={{ background: "linear-gradient(90deg, transparent, rgba(209,171,92,0.3), transparent)" }} />
                </div>
              )}

              {/* Items */}
              <div className="space-y-2">
                {items.map((item, i) => {
                  if (item.type === "section") {
                    return (
                      <div key={`sec-${item.label}`} className={`px-1 pb-1 ${i > 0 ? "pt-4" : "pt-1"}`}>
                        <div className="flex items-center gap-3">
                          <div className="h-[1px] flex-1" style={{ background: "linear-gradient(90deg, rgba(209,171,92,0.2), transparent)" }} />
                          <p className="font-sans text-[10px] font-bold text-ndfm-gold/50 uppercase tracking-[3px]">{item.label}</p>
                          <div className="h-[1px] flex-1" style={{ background: "linear-gradient(270deg, rgba(209,171,92,0.2), transparent)" }} />
                        </div>
                      </div>
                    );
                  }
                  if (item.type === "pill") {
                    return <PillCard key={item.label} item={item} onItemClick={handleItemClick} />;
                  }
                  const active = location.pathname === (item.href || "").split("?")[0];
                  return <NavItemCard key={`${item.label}-${item.href}`} item={item} active={active} onClick={() => handleItemClick(item)} />;
                })}
              </div>
            </div>
          </motion.div>

          {/* ═══ Sub-Modal (detail or list) ═══ */}
          <AnimatePresence>
            {subItem && (
              <>
                {/* Extra backdrop layer for sub-modal */}
                <motion.div
                  key="sub-bg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[102] bg-black/40"
                  onClick={() => setSubItem(null)}
                />

                <motion.div
                  key="sub-modal"
                  initial={{ opacity: 0, scale: 0.92, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 16 }}
                  transition={{ type: "spring", damping: 28, stiffness: 380, mass: 0.6 }}
                  onClick={(e) => e.stopPropagation()}
                  className="fixed z-[103] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-40px)] md:w-[520px] lg:w-[480px] overflow-hidden flex flex-col"
                  style={{
                    maxHeight: "min(80vh, 600px)",
                    borderRadius: 22,
                    background: "linear-gradient(180deg, #211E1A 0%, #171512 100%)",
                    boxShadow: "0 0 0 1px rgba(209,171,92,0.2), 0 32px 80px rgba(0,0,0,0.85), 0 0 40px rgba(209,171,92,0.08)",
                  }}
                >
                  {/* Gold accent */}
                  <div className="h-[2px] shrink-0" style={{ background: "linear-gradient(90deg, transparent, rgba(209,171,92,0.6), transparent)" }} />

                  {/* Sub-modal header */}
                  <div className="flex items-center gap-3 px-4 pt-3 pb-2 shrink-0">
                    <button
                      onClick={() => setSubItem(null)}
                      className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                      style={{ background: "rgba(255,255,255,0.06)", minHeight: 44, minWidth: 44 }}
                    >
                      <ChevronLeft size={18} className="text-ndfm-gold" />
                    </button>
                    <p className="font-sans text-[14px] font-bold text-white flex-1 truncate">{subItem.label}</p>
                    <button
                      onClick={() => { setSubItem(null); onClose(); }}
                      className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                      style={{ background: "rgba(255,255,255,0.06)", minHeight: 44, minWidth: 44 }}
                    >
                      <X size={14} className="text-white/40" />
                    </button>
                  </div>

                  {subItem.type === "detail" ? (
                    /* ── Detail card for a single page ── */
                    <div className="flex-1 overflow-y-auto px-4 pb-5" style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}>
                      {/* Hero image */}
                      {subItem.image && (
                        <div className="relative rounded-xl overflow-hidden mb-4">
                          <img src={subItem.image} alt="" className="w-full h-[120px] md:h-[160px] object-cover" style={{ filter: "brightness(0.3) saturate(0.7)" }} />
                          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(209,171,92,0.1) 0%, transparent 40%), linear-gradient(to top, #171512 0%, transparent 100%)" }} />
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <p className="font-serif font-black text-white text-[18px] md:text-[22px] leading-tight">{subItem.label}</p>
                          </div>
                        </div>
                      )}

                      {!subItem.image && (
                        <div className="mb-3">
                          <p className="font-serif font-black text-white text-[18px]">{subItem.label}</p>
                        </div>
                      )}

                      {subItem.description && (
                        <p className="font-sans text-[14px] text-white/60 leading-relaxed mb-5">{subItem.description}</p>
                      )}

                      {/* CTA button */}
                      <button
                        onClick={() => go(subItem.href)}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-sans font-bold text-[14px] active:scale-[0.97] transition-transform"
                        style={{
                          background: "linear-gradient(135deg, rgba(209,171,92,0.2) 0%, rgba(209,171,92,0.08) 100%)",
                          border: "1px solid rgba(209,171,92,0.3)",
                          color: "#D1AB5C",
                          minHeight: 48,
                        }}
                      >
                        <ExternalLink size={16} />
                        Abrir {subItem.label}
                      </button>
                    </div>
                  ) : (
                    /* ── List sub-modal (for pill items with sub-items) ── */
                    <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-2" style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}>
                      {subItem.image && (
                        <div className="relative rounded-xl overflow-hidden mb-3">
                          <img src={subItem.image} alt="" className="w-full h-[90px] md:h-[110px] object-cover" style={{ filter: "brightness(0.25)" }} />
                          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #171512, transparent)" }} />
                          <div className="absolute bottom-0 left-0 right-0 p-3">
                            <p className="font-serif font-black text-white text-[16px]">{subItem.label}</p>
                          </div>
                        </div>
                      )}

                      {subItem.items?.map((sub) => {
                        const active = location.pathname === (sub.href || "").split("?")[0];
                        return (
                          <button
                            key={sub.label}
                            onClick={() => go(sub.href)}
                            className={`w-full text-left rounded-xl px-4 py-3.5 flex items-center gap-3 active:scale-[0.97] transition-transform ${
                              active
                                ? "ring-1 ring-ndfm-gold/30"
                                : "border border-white/[0.05]"
                            }`}
                            style={{
                              WebkitTapHighlightColor: "transparent",
                              minHeight: 52,
                              background: active ? "rgba(209,171,92,0.08)" : "rgba(255,255,255,0.02)",
                            }}
                          >
                            {sub.image && <img src={sub.image} alt="" className="w-11 h-11 rounded-lg object-cover" style={{ filter: "brightness(0.5)" }} />}
                            <p className={`font-sans font-semibold text-[14px] flex-1 ${active ? "text-ndfm-gold" : "text-white"}`}>{sub.label}</p>
                            <ChevronRight size={15} className={active ? "text-ndfm-gold" : "text-white/15"} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Nav item card — elegant row with hover glow ── */
function NavItemCard({ item, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl px-4 py-3.5 flex items-center gap-3 active:scale-[0.97] transition-all duration-200 ${
        active
          ? "ring-1 ring-ndfm-gold/30"
          : "border border-white/[0.04] hover:border-white/[0.08]"
      }`}
      style={{
        WebkitTapHighlightColor: "transparent",
        minHeight: 52,
        background: active
          ? "rgba(209,171,92,0.08)"
          : "linear-gradient(135deg, rgba(255,255,255,0.025) 0%, rgba(255,255,255,0.01) 100%)",
      }}
    >
      {item.image && (
        <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" style={{ filter: "brightness(0.5) saturate(0.7)" }} />
      )}
      <div className="flex-1 min-w-0">
        <p className={`font-sans font-semibold text-[14px] leading-snug truncate ${active ? "text-ndfm-gold" : "text-white/90"}`}>
          {item.label}
        </p>
      </div>
      <ChevronRight size={15} className={active ? "text-ndfm-gold" : "text-white/15"} />
    </button>
  );
}

/* ── Pill card — opens sub-modal with nested items ── */
function PillCard({ item, onItemClick }) {
  return (
    <button
      onClick={() => onItemClick(item)}
      className="w-full rounded-xl overflow-hidden active:scale-[0.97] transition-transform"
      style={{
        WebkitTapHighlightColor: "transparent",
        background: "linear-gradient(135deg, rgba(209,171,92,0.06) 0%, rgba(255,255,255,0.02) 100%)",
        border: "1px solid rgba(209,171,92,0.12)",
      }}
    >
      {item.image && (
        <div className="relative h-[64px] md:h-[80px] overflow-hidden">
          <img src={item.image} alt="" className="w-full h-full object-cover object-top" style={{ filter: "brightness(0.25) saturate(0.7)" }} loading="lazy" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(209,171,92,0.08) 0%, transparent 50%), linear-gradient(to top, #151311 0%, transparent 100%)" }} />
        </div>
      )}
      <div className="px-4 py-3 flex items-center gap-3">
        <div className="flex-1 text-left">
          <p className="font-sans font-bold text-[14px] text-ndfm-gold leading-snug">{item.label}</p>
          <p className="font-sans text-[10px] text-white/25 mt-0.5">{item.sub?.length || 0} opciones</p>
        </div>
        <ChevronRight size={15} className="text-ndfm-gold/30" />
      </div>
    </button>
  );
}

/* ── Title helpers ── */
function getHeroTitle(label) {
  const m = {
    "MEDIA": "Mensajes y Media", "EVENTS": "Próximos Eventos", "COMMUNITY": "Nuestra Comunidad",
    "CRECER": "Crece en tu fe", "CONECTAR": "Conecta con otros", "VIVIR": "Vive tu fe",
    "Ministerios": "Descubre tu llamado", "Media": "Mensajes y Media",
    "Notas": "Tus Notas Espirituales", "Sembrar": "Generosidad que Transforma",
    "Inicio": "Bienvenido a NDFM", "Red Apostólica FCD": "Red Ap. FCD",
    "Red Apostólica UCDH": "Red Ap. UCDH", "Planes de Lectura": "Lectura Guiada",
    "Discipulados": "Crece cada día", "Próximos Pasos": "Tu camino en NDFM",
    "Chat": "Conversa y comparte", "Comunidad": "Nuestra comunidad",
    "La Biblia": "La Palabra de Dios", "Oración": "Conecta en oración",
    "Próximos Eventos": "Eventos y Escuelas", "Datos Compartidos": "Datos del equipo",
    "Tareas": "Gestión de tareas", "Celebración Semanal": "Planificación del servicio",
    "YO": "Tu espacio personal",
    "LÍDERES": "Centro de liderazgo",
  };
  return m[label] || label;
}

function getHeroSubtitle(label) {
  const m = {
    "MEDIA": "Predicaciones, series y podcasts", "EVENTS": "Escuelas, fellowship y más",
    "COMMUNITY": "Oración, noticias y directorio", "CRECER": "Devocionales, clases y más",
    "CONECTAR": "Comunidad, oración y ministerios", "VIVIR": "Eventos, mensajes y media",
    "Notas": "Captura lo que Dios te habla", "Sembrar": "Diezmos, ofrendas y proyectos",
    "Ministerios": "Cada persona tiene un propósito", "Media": "Predicaciones, series y podcasts",
    "La Biblia": "Explora por libros", "Oración": "Muro, círculos y peticiones",
    "Próximos Eventos": "Escuelas, fellowship, eventos especiales",
    "Inicio": "Tu iglesia, un toque de distancia",
    "Red Apostólica FCD": "Fuente de Cielos Abiertos",
    "Red Apostólica UCDH": "Una Casa de Hijos",
    "Planes de Lectura": "Lee la Biblia con propósito",
    "Discipulados": "Devocionales, rutas y retos",
    "Próximos Pasos": "Onboarding, mentoría y más",
    "Chat": "Chat, muro de fe y testimonios",
    "Comunidad": "Oración, noticias y directorio",
    "Datos Compartidos": "Recursos compartidos del equipo",
    "Tareas": "Pendientes y asignaciones",
    "Celebración Semanal": "Planificador, A/V, producción",
    "YO": "Perfil, notificaciones y ajustes",
    "LÍDERES": "Dashboard, CRM, reportes y más",
  };
  return m[label] || "";
}