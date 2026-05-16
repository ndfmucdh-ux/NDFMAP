import { useEffect, useRef, useCallback, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform, useAnimation } from "framer-motion";

/* ── Organic pop spring — slight overshoot for natural iOS feel ── */
const POP_SPRING = { type: "spring", damping: 22, stiffness: 260, mass: 0.9 };
const SNAP_BACK = { type: "spring", damping: 28, stiffness: 340 };
const DISMISS_EASE = [0.36, 0, 0.66, -0.06];

const itemStagger = {
  hidden: { opacity: 0, y: 18, scale: 0.96 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: 0.04 + i * 0.035,
      duration: 0.35,
      ease: [0.34, 1.56, 0.64, 1], /* overshoot ease */
    },
  }),
};

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef(null);
  const dragY = useMotionValue(0);
  const controls = useAnimation();
  const [isClosing, setIsClosing] = useState(false);

  /* Derived: backdrop dims as sheet is dragged down */
  const backdropOpacity = useTransform(dragY, [0, 350], [1, 0]);

  const go = useCallback((href) => {
    dismiss().then(() => {
      navigate(href);
      window.scrollTo({ top: 0 });
    });
  }, [navigate]);

  const dismiss = useCallback(() => {
    setIsClosing(true);
    return controls.start({
      y: "100%",
      transition: { duration: 0.28, ease: DISMISS_EASE },
    }).then(() => {
      setIsClosing(false);
      onClose();
    });
  }, [controls, onClose]);

  /* Animate in on open */
  useEffect(() => {
    if (isOpen && items) {
      dragY.set(0);
      controls.start({ y: 0, transition: POP_SPRING });
    }
  }, [isOpen, items]);

  /* Escape key */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === "Escape") dismiss(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, dismiss]);

  /* Bulletproof scroll lock — position:fixed for iOS */
  useEffect(() => {
    if (!isOpen) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    return () => {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.overflow = "";
      html.style.overflow = "";
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  /* Swipe-down-to-dismiss */
  const handleDragEnd = (_, info) => {
    if (info.velocity.y > 250 || info.offset.y > 100) {
      dismiss();
    } else {
      controls.start({ y: 0, transition: SNAP_BACK });
    }
  };

  if (!isOpen || !items) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="nav-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{ opacity: backdropOpacity }}
        className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-[2px]"
        onClick={dismiss}
      />
      <motion.div
        key="nav-sheet"
        initial={{ y: "100%" }}
        animate={controls}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.03, bottom: 0.5 }}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        style={{ y: dragY }}
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-0 left-0 right-0 z-[101] max-h-[88dvh] bg-[#1A1816] rounded-t-[1.75rem] shadow-[0_-20px_80px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col"
        style={{ y: dragY, borderTop: "1px solid rgba(209,171,92,0.15)" }}
      >
        {/* iOS drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 shrink-0 cursor-grab active:cursor-grabbing touch-none">
          <div className="w-10 h-[5px] rounded-full bg-white/25" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
              alt="NDFM"
              className="h-7 w-7 rounded-full object-cover"
            />
            <div>
              <p className="font-sans text-[12px] font-black tracking-[2px] text-white/80 uppercase leading-none">{label}</p>
              <p className="font-sans text-[9px] text-white/30 tracking-wider">Nación de Fe Michigan</p>
            </div>
          </div>
          <button
            onClick={dismiss}
            className="font-sans text-[13px] font-bold text-ndfm-gold hover:text-ndfm-gold-light active:scale-90 transition-all px-2 py-1"
          >
            Cerrar
          </button>
        </div>

        {/* Scrollable content — overscroll-contain prevents scroll chaining to body */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overscroll-contain px-3.5 pb-4 space-y-2"
          style={{ WebkitOverflowScrolling: "touch" }}
          onTouchStart={(e) => {
            /* Allow drag handle area only for sheet drag; inner scroll stays independent */
            const el = scrollRef.current;
            if (el && el.scrollTop <= 0) {
              el.dataset.atTop = "true";
            } else {
              el.dataset.atTop = "false";
            }
          }}
        >
          {/* Hero banner with organic scale-in */}
          {heroImage && (
            <motion.div
              variants={itemStagger}
              custom={0}
              initial="hidden"
              animate="visible"
              className="relative rounded-2xl overflow-hidden"
            >
              <img
                src={heroImage}
                alt=""
                className="w-full h-[120px] sm:h-[140px] object-cover"
                style={{ filter: "brightness(0.32) saturate(0.8)" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-[#1A1816]/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="font-sans text-[9px] font-bold text-ndfm-gold/50 uppercase tracking-[2px] mb-0.5">{label}</p>
                <p className="font-serif font-black text-white text-[17px] leading-tight">{getHeroTitle(label)}</p>
                <p className="font-sans text-[11px] text-white/40 mt-0.5">{getHeroSubtitle(label)}</p>
              </div>
            </motion.div>
          )}

          {/* Menu items — each with staggered pop entrance */}
          {items.map((item, i) => {
            if (item.type === "section") {
              return (
                <motion.div
                  key={`sec-${item.label}`}
                  variants={itemStagger}
                  custom={i + 1}
                  initial="hidden"
                  animate="visible"
                  className="px-1 pt-3 pb-0.5"
                >
                  <p className="font-sans text-[9px] font-bold text-ndfm-gold/40 uppercase tracking-[2.5px]">{item.label}</p>
                </motion.div>
              );
            }
            if (item.type === "pill") {
              return <PillCard key={item.label} item={item} go={go} index={i + 1} />;
            }
            const active = location.pathname === (item.href || "").split("?")[0];
            return <NavItemCard key={`${item.label}-${item.href}`} item={item} active={active} index={i + 1} go={go} />;
          })}

          {/* Safe-area spacer */}
          <div className="h-[env(safe-area-inset-bottom)]" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ── Nav item card with image ── */
function NavItemCard({ item, active, index, go }) {
  const image = item.image || getDefaultImage(item.href);

  return (
    <motion.button
      variants={itemStagger}
      custom={index}
      initial="hidden"
      animate="visible"
      onClick={() => go(item.href)}
      className={`w-full text-left rounded-2xl overflow-hidden active:scale-[0.96] transition-transform duration-150 ${
        active
          ? "ring-[1.5px] ring-ndfm-gold/40 bg-ndfm-gold/[0.06]"
          : "bg-white/[0.03] border border-white/[0.06]"
      }`}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {image && (
        <div className="relative h-[68px] overflow-hidden">
          <img src={image} alt="" className="w-full h-full object-cover" style={{ filter: "brightness(0.38) saturate(0.75)" }} loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-transparent to-transparent opacity-90" />
        </div>
      )}
      <div className="px-4 py-2.5 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className={`font-sans font-bold text-[14px] leading-snug truncate ${active ? "text-ndfm-gold" : "text-white"}`}>
            {item.label}
          </p>
        </div>
        <ChevronRight size={14} className={active ? "text-ndfm-gold" : "text-white/20"} />
      </div>
    </motion.button>
  );
}

/* ── Network pill card ── */
function PillCard({ item, go, index }) {
  return (
    <motion.div variants={itemStagger} custom={index} initial="hidden" animate="visible" className="space-y-1.5">
      <button
        onClick={() => go(item.href)}
        className="w-full rounded-2xl overflow-hidden bg-white/[0.03] border border-white/[0.06] active:scale-[0.96] transition-transform duration-150"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        {item.image && (
          <div className="relative h-[68px] overflow-hidden">
            <img src={item.image} alt="" className="w-full h-full object-cover object-top" style={{ filter: "brightness(0.32) saturate(0.75)" }} loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816] via-transparent to-transparent opacity-90" />
          </div>
        )}
        <div className="px-4 py-2.5 flex items-center gap-3">
          <div className="flex-1 text-left">
            <p className="font-sans font-bold text-[14px] text-ndfm-gold leading-snug">{item.label}</p>
            <p className="font-sans text-[10px] text-white/25">Ver hub completo</p>
          </div>
          <ChevronRight size={14} className="text-ndfm-gold/30" />
        </div>
      </button>
      {item.sub && (
        <div className="grid grid-cols-2 gap-1.5">
          {item.sub.map((s, si) => (
            <motion.button
              key={s.label}
              variants={itemStagger}
              custom={index + si + 1}
              initial="hidden"
              animate="visible"
              onClick={() => go(s.href)}
              className="text-left px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.04] font-sans text-[12px] text-white/50 hover:text-ndfm-gold active:bg-ndfm-gold/[0.06] active:scale-[0.96] transition-all duration-150"
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              {s.label}
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

/* ── Title/subtitle maps ── */
function getHeroTitle(label) {
  const m = {
    "CRECER": "Crece en tu fe", "CONECTAR": "Conecta con otros", "VIVIR": "Vive tu fe",
    "YO": "Tu espacio personal", "LÍDERES": "Centro de Liderazgo",
    "Ministerios": "Descubre tu llamado", "Media": "Mensajes y Media",
    "Notas": "Tus Notas Espirituales", "Sembrar": "Generosidad que Transforma",
    "Datos Compartidos": "Recursos del Equipo", "Tareas": "Gestión de Tareas",
    "Devocional": "Tu Devocional Diario", "Inicio": "Bienvenido a NDFM",
    "Red Apostólica FCD": "Red FCD", "Red Apostólica UCDH": "Red UCDH",
    "Planes de Lectura": "Lectura Guiada", "Próximos Eventos": "No te pierdas nada",
    "Discipulados": "Crece cada día", "Próximos Pasos": "Tu camino en NDFM",
    "Chat": "Conversa y comparte", "Comunidad": "Nuestra comunidad",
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
    "Planes de Lectura": "Planes guiados para tu crecimiento",
    "Próximos Eventos": "Escuelas, fellowship y más",
    "Discipulados": "Devocionales, rutas y retos",
    "Próximos Pasos": "Onboarding, mentoría y conexión",
    "Chat": "Chat, testimonios y fe", "Comunidad": "Oración, noticias y directorio",
    "Celebración Semanal": "Servicio, A/V y producción",
    "La Biblia": "Explora por libros", "Oración": "Muro, círculos y peticiones",
    "Planea Tu Visita": "Tour virtual y guía de visita", "Ministerios": "Cada persona tiene un propósito",
    "Media": "Predicaciones, series y podcasts",
  };
  return m[label] || "";
}

/* ── Default images per route — comprehensive fallback map ── */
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
    "/registro-eventos": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&q=60",
    "/asistencia": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
    "/mensajes-hub": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/shared-data": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60",
    "/asistente-ia": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=60",
    "/sermon-assistant": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=60",
  };
  const base = href.split("?")[0];
  return map[base] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60";
}