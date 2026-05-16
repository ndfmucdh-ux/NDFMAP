import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/*
 * NavModal — iOS-native sheet card.
 *
 * Apple HIG compliance:
 *  ✓ position:fixed scroll-lock that restores scroll position cleanly
 *  ✓ overscroll-behavior:contain on inner scroll to prevent body bleed
 *  ✓ auto-height (max 80vh) so short lists don't get huge empty gaps
 *  ✓ Sub-modal stack for drill-down navigation
 *  ✓ 44pt tap targets, safe-area padding, backdrop-blur
 */

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef(null);
  const savedScrollY = useRef(0);
  const [subModal, setSubModal] = useState(null);

  const go = useCallback((href) => {
    onClose();
    setSubModal(null);
    setTimeout(() => {
      navigate(href);
      window.scrollTo({ top: 0 });
    }, 100);
  }, [onClose, navigate]);

  useEffect(() => {
    if (!isOpen) setSubModal(null);
  }, [isOpen]);

  /* Escape key */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") { subModal ? setSubModal(null) : onClose(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose, subModal]);

  /* iOS-proof scroll lock — position:fixed with scroll-position preservation */
  useEffect(() => {
    if (!isOpen) return;
    savedScrollY.current = window.scrollY;
    const body = document.body;
    const root = document.getElementById("root");
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY.current}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.overflow = "hidden";
    if (root) root.style.overflow = "hidden";
    return () => {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.overflow = "";
      if (root) root.style.overflow = "";
      window.scrollTo(0, savedScrollY.current);
    };
  }, [isOpen]);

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
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm"
            onClick={() => { subModal ? setSubModal(null) : onClose(); }}
          />

          {/* Main Card — auto-height, centered, max 80vh */}
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.6 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[101] inset-x-3 md:inset-x-auto md:left-1/2 md:w-[480px] md:-translate-x-1/2 top-[3vh] bg-[#1A1816] rounded-[1.25rem] shadow-[0_24px_80px_rgba(0,0,0,0.7)] border border-white/[0.06] overflow-hidden flex flex-col"
            style={{ maxHeight: "calc(92vh - env(safe-area-inset-bottom) - 70px)" }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-2 pb-1 shrink-0">
              <div className="w-9 h-[4px] rounded-full bg-white/15" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 pb-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <img
                  src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                  alt="NDFM" className="h-7 w-7 rounded-full object-cover"
                />
                <div>
                  <p className="font-sans text-[11px] font-black tracking-[2px] text-white/80 uppercase leading-none">{label}</p>
                  <p className="font-sans text-[9px] text-white/30 tracking-wider">Michigan</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="font-sans text-[14px] font-semibold text-ndfm-gold active:scale-90 transition-transform px-2 py-1"
                style={{ minHeight: 44, minWidth: 44, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                Cerrar
              </button>
            </div>

            {/* Scrollable content */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-3 pb-4 space-y-1.5"
              style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
            >
              {/* Hero banner */}
              {heroImage && (
                <div className="relative rounded-2xl overflow-hidden mb-1">
                  <img src={heroImage} alt="" className="w-full h-[100px] md:h-[120px] object-cover" style={{ filter: "brightness(0.3) saturate(0.8)" }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-[#1A1816]/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="font-serif font-black text-white text-[15px] leading-tight">{getHeroTitle(label)}</p>
                    <p className="font-sans text-[10px] text-white/40 mt-0.5">{getHeroSubtitle(label)}</p>
                  </div>
                </div>
              )}

              {/* Items */}
              {items.map((item, i) => {
                if (item.type === "section") {
                  return (
                    <div key={`sec-${item.label}`} className="px-1 pt-3 pb-0.5">
                      <p className="font-sans text-[9px] font-bold text-ndfm-gold/40 uppercase tracking-[2.5px]">{item.label}</p>
                    </div>
                  );
                }
                if (item.type === "pill") {
                  return <PillCard key={item.label} item={item} onItemClick={handleItemClick} />;
                }
                const active = location.pathname === (item.href || "").split("?")[0];
                return <NavItemCard key={`${item.label}-${item.href}`} item={item} active={active} go={go} />;
              })}
            </div>
          </motion.div>

          {/* Sub-Modal */}
          <AnimatePresence>
            {subModal && (
              <motion.div
                key="sub-modal"
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 30, scale: 0.97 }}
                transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.6 }}
                onClick={(e) => e.stopPropagation()}
                className="fixed z-[102] inset-x-5 md:inset-x-auto md:left-1/2 md:w-[440px] md:-translate-x-1/2 top-[6vh] bg-[#1E1C19] rounded-[1.25rem] shadow-[0_24px_80px_rgba(0,0,0,0.8)] border border-white/[0.06] overflow-hidden flex flex-col"
                style={{ maxHeight: "calc(84vh - env(safe-area-inset-bottom) - 70px)" }}
              >
                <div className="flex items-center gap-2 px-3 pt-3 pb-2 shrink-0">
                  <button
                    onClick={() => setSubModal(null)}
                    className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform"
                    style={{ minHeight: 44, minWidth: 44 }}
                  >
                    <ChevronLeft size={18} className="text-ndfm-gold" />
                  </button>
                  <p className="font-sans text-[13px] font-bold text-white/80 flex-1">{subModal.label}</p>
                  <button
                    onClick={() => { setSubModal(null); onClose(); }}
                    className="font-sans text-[13px] font-semibold text-ndfm-gold px-2"
                    style={{ minHeight: 44, display: "flex", alignItems: "center" }}
                  >
                    Cerrar
                  </button>
                </div>

                {subModal.image && (
                  <div className="relative mx-3 rounded-xl overflow-hidden mb-2">
                    <img src={subModal.image} alt="" className="w-full h-[72px] object-cover" style={{ filter: "brightness(0.3)" }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E1C19] to-transparent" />
                  </div>
                )}

                <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1.5" style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}>
                  {subModal.items.map((sub) => {
                    const active = location.pathname === (sub.href || "").split("?")[0];
                    return (
                      <button
                        key={sub.label}
                        onClick={() => go(sub.href)}
                        className={`w-full text-left rounded-xl px-4 py-3.5 flex items-center gap-3 active:scale-[0.97] transition-transform ${
                          active ? "bg-ndfm-gold/[0.08] ring-1 ring-ndfm-gold/30" : "bg-white/[0.03] border border-white/[0.05]"
                        }`}
                        style={{ WebkitTapHighlightColor: "transparent", minHeight: 48 }}
                      >
                        {sub.image && <img src={sub.image} alt="" className="w-10 h-10 rounded-lg object-cover" style={{ filter: "brightness(0.5)" }} />}
                        <p className={`font-sans font-semibold text-[14px] flex-1 ${active ? "text-ndfm-gold" : "text-white"}`}>{sub.label}</p>
                        <ChevronRight size={15} className={active ? "text-ndfm-gold" : "text-white/20"} />
                      </button>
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

/* ── Compact card item — no hero image, just a list row ── */
function NavItemCard({ item, active, go }) {
  return (
    <button
      onClick={() => go(item.href)}
      className={`w-full text-left rounded-xl px-4 py-3 flex items-center gap-3 active:scale-[0.97] transition-transform ${
        active ? "bg-ndfm-gold/[0.06] ring-1 ring-ndfm-gold/30" : "bg-white/[0.02] border border-white/[0.05]"
      }`}
      style={{ WebkitTapHighlightColor: "transparent", minHeight: 48 }}
    >
      <p className={`font-sans font-semibold text-[14px] leading-snug truncate flex-1 ${active ? "text-ndfm-gold" : "text-white/90"}`}>
        {item.label}
      </p>
      <ChevronRight size={15} className={active ? "text-ndfm-gold" : "text-white/15"} />
    </button>
  );
}

/* ── Pill card — opens sub-modal ── */
function PillCard({ item, onItemClick }) {
  return (
    <button
      onClick={() => onItemClick(item)}
      className="w-full rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.05] active:scale-[0.97] transition-transform"
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {item.image && (
        <div className="relative h-[56px] overflow-hidden">
          <img src={item.image} alt="" className="w-full h-full object-cover object-top" style={{ filter: "brightness(0.3)" }} loading="lazy" />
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
  );
}

/* ── Title helpers ── */
function getHeroTitle(label) {
  const m = {
    "MEDIA": "Mensajes y Media", "EVENTS": "Próximos Eventos", "COMMUNITY": "Nuestra Comunidad",
    "CRECER": "Crece en tu fe", "CONECTAR": "Conecta con otros", "VIVIR": "Vive tu fe",
    "Ministerios": "Descubre tu llamado", "Media": "Mensajes y Media",
    "Notas": "Tus Notas Espirituales", "Sembrar": "Generosidad que Transforma",
    "Inicio": "Bienvenido a NDFM", "Red Apostólica FCD": "Red FCD",
    "Red Apostólica UCDH": "Red UCDH", "Planes de Lectura": "Lectura Guiada",
    "Discipulados": "Crece cada día", "Próximos Pasos": "Tu camino en NDFM",
    "Chat": "Conversa y comparte", "Comunidad": "Nuestra comunidad",
    "La Biblia": "La Palabra de Dios", "Oración": "Conecta en oración",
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
  };
  return m[label] || "";
}