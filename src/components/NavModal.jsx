import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Centered modal card with sub-modal stack ── */

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef(null);
  const [subModal, setSubModal] = useState(null); // { label, items, image }

  const go = useCallback((href) => {
    onClose();
    setSubModal(null);
    setTimeout(() => {
      navigate(href);
      window.scrollTo({ top: 0 });
    }, 120);
  }, [onClose, navigate]);

  /* Reset sub-modal on close */
  useEffect(() => {
    if (!isOpen) setSubModal(null);
  }, [isOpen]);

  /* Escape key */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") {
        if (subModal) setSubModal(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose, subModal]);

  /* Prevent body scroll without position:fixed (avoids freeze) */
  useEffect(() => {
    if (!isOpen) return;
    const body = document.body;
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    return () => {
      body.style.overflow = "";
      body.style.touchAction = "";
    };
  }, [isOpen]);

  /* Handle item click — if item has sub-items, open sub-modal; otherwise navigate */
  const handleItemClick = useCallback((item) => {
    if (item.sub && item.sub.length > 0) {
      setSubModal({ label: item.label, items: item.sub, image: item.image });
    } else {
      go(item.href);
    }
  }, [go]);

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
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm"
            onClick={() => { if (subModal) setSubModal(null); else onClose(); }}
          />

          {/* Main Card */}
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 340, mass: 0.7 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[101] left-3 right-3 lg:left-1/2 lg:w-[460px] lg:-translate-x-1/2 top-[4vh] bottom-[calc(70px+env(safe-area-inset-bottom))] lg:top-[8vh] lg:bottom-[8vh] bg-[#1A1816] rounded-[1.5rem] shadow-[0_24px_80px_rgba(0,0,0,0.7)] border border-[rgba(209,171,92,0.12)] overflow-hidden flex flex-col"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-10 h-[4.5px] rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 pb-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <img
                  src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                  alt="NDFM"
                  className="h-7 w-7 rounded-full object-cover"
                />
                <div>
                  <p className="font-sans text-[11px] font-black tracking-[2px] text-white/80 uppercase leading-none">{label}</p>
                  <p className="font-sans text-[9px] text-white/30 tracking-wider">Michigan</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="font-sans text-[13px] font-bold text-ndfm-gold hover:text-ndfm-gold-light active:scale-90 transition-all px-2 py-1"
                style={{ minHeight: "unset", minWidth: "unset" }}
              >
                Cerrar
              </button>
            </div>

            {/* Scrollable content */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4 space-y-2"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* Hero banner */}
              {heroImage && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.06, duration: 0.3 }}
                  className="relative rounded-2xl overflow-hidden"
                >
                  <img
                    src={heroImage}
                    alt=""
                    className="w-full h-[110px] sm:h-[130px] object-cover"
                    style={{ filter: "brightness(0.3) saturate(0.8)" }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-[#1A1816]/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3.5">
                    <p className="font-sans text-[8px] font-bold text-ndfm-gold/50 uppercase tracking-[2px] mb-0.5">{label}</p>
                    <p className="font-serif font-black text-white text-[16px] leading-tight">{getHeroTitle(label)}</p>
                    <p className="font-sans text-[10px] text-white/40 mt-0.5">{getHeroSubtitle(label)}</p>
                  </div>
                </motion.div>
              )}

              {/* Items */}
              {items.map((item, i) => {
                if (item.type === "section") {
                  return (
                    <motion.div
                      key={`sec-${item.label}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + i * 0.02, duration: 0.25 }}
                      className="px-1 pt-2.5 pb-0.5"
                    >
                      <p className="font-sans text-[9px] font-bold text-ndfm-gold/40 uppercase tracking-[2.5px]">{item.label}</p>
                    </motion.div>
                  );
                }
                if (item.type === "pill") {
                  return <PillCard key={item.label} item={item} onItemClick={handleItemClick} index={i} />;
                }
                const active = location.pathname === (item.href || "").split("?")[0];
                return <NavItemCard key={`${item.label}-${item.href}`} item={item} active={active} index={i} go={go} />;
              })}

              <div className="h-[env(safe-area-inset-bottom)]" />
            </div>
          </motion.div>

          {/* ═══ Sub-Modal overlay ═══ */}
          <AnimatePresence>
            {subModal && (
              <motion.div
                key="sub-modal"
                initial={{ opacity: 0, x: 60, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.97 }}
                transition={{ type: "spring", damping: 28, stiffness: 340, mass: 0.7 }}
                onClick={(e) => e.stopPropagation()}
                className="fixed z-[102] left-5 right-5 lg:left-1/2 lg:w-[420px] lg:-translate-x-1/2 top-[8vh] bottom-[calc(80px+env(safe-area-inset-bottom))] lg:top-[12vh] lg:bottom-[12vh] bg-[#1E1C19] rounded-[1.5rem] shadow-[0_24px_80px_rgba(0,0,0,0.8)] border border-[rgba(209,171,92,0.15)] overflow-hidden flex flex-col"
              >
                {/* Sub-modal header */}
                <div className="flex items-center gap-2 px-4 pt-3 pb-2 shrink-0">
                  <button
                    onClick={() => setSubModal(null)}
                    className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform"
                    style={{ minHeight: "unset", minWidth: "unset" }}
                  >
                    <ChevronLeft size={16} className="text-ndfm-gold" />
                  </button>
                  <p className="font-sans text-[12px] font-bold text-white/80 tracking-wide flex-1">{subModal.label}</p>
                  <button
                    onClick={() => { setSubModal(null); onClose(); }}
                    className="font-sans text-[12px] font-bold text-ndfm-gold px-2 py-1"
                    style={{ minHeight: "unset", minWidth: "unset" }}
                  >
                    Cerrar
                  </button>
                </div>

                {/* Sub-modal hero */}
                {subModal.image && (
                  <div className="relative mx-3 rounded-xl overflow-hidden mb-2">
                    <img src={subModal.image} alt="" className="w-full h-[80px] object-cover" style={{ filter: "brightness(0.3)" }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E1C19] to-transparent" />
                  </div>
                )}

                {/* Sub-modal items */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4 space-y-2" style={{ WebkitOverflowScrolling: "touch" }}>
                  {subModal.items.map((sub, si) => {
                    const active = location.pathname === (sub.href || "").split("?")[0];
                    return (
                      <motion.button
                        key={sub.label}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: si * 0.04, duration: 0.25 }}
                        onClick={() => go(sub.href)}
                        className={`w-full text-left rounded-xl px-4 py-3 flex items-center gap-3 active:scale-[0.97] transition-transform ${
                          active ? "bg-ndfm-gold/[0.08] ring-1 ring-ndfm-gold/30" : "bg-white/[0.03] border border-white/[0.06]"
                        }`}
                        style={{ WebkitTapHighlightColor: "transparent" }}
                      >
                        {sub.image && (
                          <img src={sub.image} alt="" className="w-10 h-10 rounded-lg object-cover" style={{ filter: "brightness(0.5)" }} />
                        )}
                        <p className={`font-sans font-bold text-[13px] flex-1 ${active ? "text-ndfm-gold" : "text-white"}`}>{sub.label}</p>
                        <ChevronRight size={14} className={active ? "text-ndfm-gold" : "text-white/20"} />
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Card item ── */
function NavItemCard({ item, active, index, go }) {
  const image = item.image || getDefaultImage(item.href);

  return (
    <motion.button
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.04 + index * 0.025, duration: 0.25 }}
      onClick={() => go(item.href)}
      className={`w-full text-left rounded-2xl overflow-hidden active:scale-[0.97] transition-transform duration-100 ${
        active
          ? "ring-[1.5px] ring-ndfm-gold/40 bg-ndfm-gold/[0.06]"
          : "bg-white/[0.03] border border-white/[0.06]"
      }`}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {image && (
        <div className="relative h-[64px] overflow-hidden">
          <img src={image} alt="" className="w-full h-full object-cover" style={{ filter: "brightness(0.35) saturate(0.75)" }} loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-transparent to-transparent opacity-90" />
        </div>
      )}
      <div className="px-4 py-2.5 flex items-center gap-3">
        <p className={`font-sans font-bold text-[13px] leading-snug truncate flex-1 ${active ? "text-ndfm-gold" : "text-white"}`}>
          {item.label}
        </p>
        <ChevronRight size={14} className={active ? "text-ndfm-gold" : "text-white/20"} />
      </div>
    </motion.button>
  );
}

/* ── Pill card (network hubs) — now opens sub-modal instead of navigating ── */
function PillCard({ item, onItemClick, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.04 + index * 0.025, duration: 0.25 }}
    >
      <button
        onClick={() => onItemClick(item)}
        className="w-full rounded-2xl overflow-hidden bg-white/[0.03] border border-white/[0.06] active:scale-[0.97] transition-transform duration-100"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        {item.image && (
          <div className="relative h-[64px] overflow-hidden">
            <img src={item.image} alt="" className="w-full h-full object-cover object-top" style={{ filter: "brightness(0.3) saturate(0.75)" }} loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-transparent to-transparent opacity-90" />
          </div>
        )}
        <div className="px-4 py-2.5 flex items-center gap-3">
          <div className="flex-1 text-left">
            <p className="font-sans font-bold text-[13px] text-ndfm-gold leading-snug">{item.label}</p>
            <p className="font-sans text-[9px] text-white/25">{item.sub?.length || 0} opciones</p>
          </div>
          <ChevronRight size={14} className="text-ndfm-gold/30" />
        </div>
      </button>
    </motion.div>
  );
}

/* ── Title helpers ── */
function getHeroTitle(label) {
  const m = {
    "CRECER": "Crece en tu fe", "CONECTAR": "Conecta con otros", "VIVIR": "Vive tu fe",
    "YO": "Tu espacio personal", "LÍDERES": "Centro de Liderazgo",
    "Ministerios": "Descubre tu llamado", "Media": "Mensajes y Media", "MEDIA": "Mensajes y Media",
    "Notas": "Tus Notas Espirituales", "Sembrar": "Generosidad que Transforma",
    "Datos Compartidos": "Recursos del Equipo", "Tareas": "Gestión de Tareas",
    "Devocional": "Tu Devocional Diario", "Inicio": "Bienvenido a NDFM",
    "Red Apostólica FCD": "Red FCD", "Red Apostólica UCDH": "Red UCDH",
    "Planes de Lectura": "Lectura Guiada", "Próximos Eventos": "No te pierdas nada",
    "Discipulados": "Crece cada día", "Próximos Pasos": "Tu camino en NDFM",
    "Chat": "Conversa y comparte", "Comunidad": "Nuestra comunidad",
    "EVENTS": "Próximos Eventos", "COMMUNITY": "Nuestra Comunidad",
    "Celebración Semanal": "Planifica la celebración", "La Biblia": "La Palabra de Dios",
    "Oración": "Conecta en oración", "Planea Tu Visita": "Bienvenido",
  };
  return m[label] || label;
}

function getHeroSubtitle(label) {
  const m = {
    "CRECER": "Devocionales, clases y más", "CONECTAR": "Comunidad, oración y ministerios",
    "VIVIR": "Eventos, mensajes y media", "YO": "Perfil, notificaciones y ajustes",
    "LÍDERES": "Dashboard, reportes y herramientas",
    "Notas": "Captura lo que Dios te habla", "Sembrar": "Diezmos, ofrendas y proyectos",
    "Datos Compartidos": "Archivos y datos compartidos", "Tareas": "Organiza tu servicio",
    "Devocional": "Reflexión diaria en la Palabra", "Inicio": "Virtual tour y equipo",
    "Red Apostólica FCD": "El Diseño de Hijos", "Red Apostólica UCDH": "Una Casa de Hijos",
    "Planes de Lectura": "Planes guiados", "Próximos Eventos": "Escuelas, fellowship y más",
    "Discipulados": "Devocionales, rutas y retos", "Próximos Pasos": "Onboarding y mentoría",
    "Chat": "Chat, testimonios y fe", "Comunidad": "Oración, noticias y directorio",
    "MEDIA": "Predicaciones, series y podcasts", "EVENTS": "Escuelas, fellowship y más",
    "COMMUNITY": "Oración, noticias y directorio",
    "Celebración Semanal": "Servicio, A/V y producción", "La Biblia": "Explora por libros",
    "Oración": "Muro, círculos y peticiones", "Planea Tu Visita": "Tour virtual y guía",
    "Ministerios": "Cada persona tiene un propósito", "Media": "Predicaciones, series y podcasts",
  };
  return m[label] || "";
}

/* ── Default images per route ── */
function getDefaultImage(href) {
  if (!href) return null;
  const map = {
    "/devocionales": "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=60",
    "/biblia": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60",
    "/planes-lectura": "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=400&q=60",
    "/clases-discipulado": "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=400&q=60",
    "/rutas": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=60",
    "/retos": "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=400&q=60",
    "/mentoria": "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=400&q=60",
    "/universidad": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60",
    "/notas": "https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&q=60",
    "/blog-predicaciones": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/series-predicaciones": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60",
    "/predicadores": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&q=60",
    "/audio-sermones": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&q=60",
    "/galeria": "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&q=60",
    "/transmision": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&q=60",
    "/noticias": "https://images.unsplash.com/photo-1504711434969-e33886168d9c?w=400&q=60",
    "/chat": "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=400&q=60",
    "/comunidad": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/oracion": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60",
    "/canal-oracion": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60",
    "/circulos-oracion": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60",
    "/ministerios-hub": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/voluntarios": "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&q=60",
    "/casas-de-vida": "https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?w=400&q=60",
    "/superkids": "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60",
    "/youthverse": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/hijas-del-rey": "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=400&q=60",
    "/hijos-del-rey": "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=400&q=60",
    "/matrimonios": "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&q=60",
    "/calendario": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60",
    "/donaciones": "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400&q=60",
    "/muro-de-fe": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60",
    "/testimonios": "https://images.unsplash.com/photo-1475137979732-b349acb6b7e3?w=400&q=60",
    "/perfil": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=60",
    "/notificaciones": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
    "/changelog": "https://images.unsplash.com/photo-1504711434969-e33886168d9c?w=400&q=60",
    "/encuestas": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
    "/formularios": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=60",
    "/directorio": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
    "/virtual-tour": "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60",
    "/equipo-ministerial": "https://images.unsplash.com/photo-1475137979732-b349acb6b7e3?w=400&q=60",
    "/directorio-talentos": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60",
    "/primeros-pasos-hub": "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60",
    "/onboarding": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
    "/nuevos-creyentes": "https://images.unsplash.com/photo-1470115636492-6d2b56f9b754?w=400&q=60",
    "/visita": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/ministerio-mentores": "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&q=60",
    "/suscripciones": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=60",
    "/biblioteca": "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=60",
    "/mis-descargas": "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=400&q=60",
    "/chat-pastoral": "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=400&q=60",
    "/testimonios-multimedia": "https://images.unsplash.com/photo-1475137979732-b349acb6b7e3?w=400&q=60",
    "/shared-data": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60",
    "/tareas": "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60",
    "/red-fcd": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    "/directorio-fcd": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    "/apostoles": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
    "/ap-claribel-mojica": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
    "/red-ucdh": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    "/ap-danny-soria": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/485c10e3b_Apostoldanny.png",
    "/ap-damaris-soria": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/523ca9b94_Apostoldamaris.png",
    "/casa-dashboard": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
    "/panel-voluntarios": "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=400&q=60",
    "/checkin": "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=400&q=60",
    "/sanctuary": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=60",
    "/tienda-fcd": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=60",
    "/gather": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60",
    "/lumina": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/leaders-dashboard": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
    "/leaders-hub": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/service-planner": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/av-team": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&q=60",
    "/production-team": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&q=60",
    "/floor-managers": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=60",
    "/people-crm": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
    "/admin/centro": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
    "/admin/reportes": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
    "/guarderia": "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60",
    "/campus": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/mis-envios": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=60",
    "/sermones-ucdh": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    "/sermones-fcd": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    "/multi-site-ucdh": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    "/multi-site-fcd": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    "/categorias-eventos": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60",
    "/peticiones": "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=60",
    "/mensajes-hub": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/asistente-ia": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=60",
    "/sermon-assistant": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=60",
  };
  const base = (href || "").split("?")[0];
  return map[base] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60";
}