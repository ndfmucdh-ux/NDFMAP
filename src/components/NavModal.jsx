import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X, ChevronRight, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const backdrop = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

const card = {
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", damping: 30, stiffness: 320 } },
  exit: { opacity: 0, y: 30, scale: 0.96, transition: { duration: 0.18 } },
};

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();

  const go = (href) => {
    onClose();
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  if (!isOpen || !items) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="nav-modal-backdrop"
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[rgba(0,0,0,0.75)] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            key="nav-modal-card"
            variants={card}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] max-h-[85dvh] bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col"
          >
            {/* ── Header bar ── */}
            <div className="flex items-center justify-between px-5 py-3.5 shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                  alt="NDFM"
                  className="h-8 w-8 rounded-full object-cover"
                />
              </div>
              <div className="text-right flex items-center gap-3">
                <div>
                  <p className="font-sans text-[11px] font-black tracking-[2px] text-white/80 uppercase leading-none">{label}</p>
                  <p className="font-sans text-[9px] text-white/35 tracking-wider">Michigan</p>
                </div>
                <button
                  onClick={onClose}
                  className="font-sans text-[13px] font-bold text-ndfm-gold hover:text-ndfm-gold-light active:scale-95 transition-all"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* ── Scrollable content ── */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+16px)]"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* Hero banner */}
              {heroImage && (
                <div className="relative rounded-2xl overflow-hidden mb-4">
                  <img
                    src={heroImage}
                    alt=""
                    className="w-full h-[140px] sm:h-[160px] object-cover"
                    style={{ filter: "brightness(0.4) saturate(0.8)" }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="font-sans text-[9px] font-bold text-ndfm-gold/70 uppercase tracking-[2px] mb-1">{label}</p>
                    <p className="font-serif font-black text-white text-[20px] leading-tight">
                      {getHeroTitle(label)}
                    </p>
                    <p className="font-sans text-[12px] text-white/50 mt-0.5">{getHeroSubtitle(label)}</p>
                  </div>
                </div>
              )}

              {/* Items as rich cards */}
              <div className="space-y-3 pb-2">
                {items.map((item, i) => {
                  if (item.type === "section") {
                    return (
                      <div key={item.label} className="px-1 pt-3 pb-1">
                        <p className="font-sans text-[9px] font-bold text-ndfm-gold/50 uppercase tracking-[2.5px]">{item.label}</p>
                      </div>
                    );
                  }

                  if (item.type === "pill") {
                    return <PillCard key={item.label} item={item} go={go} />;
                  }

                  const active = location.pathname === item.href || location.pathname + location.search === item.href;
                  return (
                    <NavItemCard
                      key={item.label}
                      item={item}
                      active={active}
                      index={i}
                      go={go}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Rich nav item card ── */
function NavItemCard({ item, active, index, go }) {
  const image = item.image || getDefaultImage(item.href);

  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      onClick={() => go(item.href)}
      className={`w-full text-left rounded-2xl overflow-hidden transition-all duration-150 active:scale-[0.98] ${
        active
          ? "ring-2 ring-ndfm-gold/40 bg-ndfm-gold/5"
          : "bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06]"
      }`}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {/* Image strip */}
      {image && (
        <div className="relative h-[90px] overflow-hidden">
          <img src={image} alt="" className="w-full h-full object-cover" style={{ filter: "brightness(0.45) saturate(0.8)" }} loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent opacity-80" />
        </div>
      )}

      {/* Text */}
      <div className="px-4 py-3 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className={`font-sans font-bold text-[15px] leading-snug truncate ${active ? "text-ndfm-gold" : "text-white"}`}>
            {item.label}
          </p>
          {item.description && (
            <p className="font-sans text-[11px] text-white/40 mt-0.5 line-clamp-1">{item.description}</p>
          )}
        </div>
        <ChevronRight size={16} className={`shrink-0 ${active ? "text-ndfm-gold" : "text-white/20"}`} />
      </div>
    </motion.button>
  );
}

/* ── Pill-type card (for network hubs) ── */
function PillCard({ item, go }) {
  return (
    <div className="space-y-1.5">
      <button
        onClick={() => go(item.href)}
        className="w-full rounded-2xl overflow-hidden bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] active:scale-[0.98] transition-all"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        {item.image && (
          <div className="relative h-[90px] overflow-hidden">
            <img src={item.image} alt="" className="w-full h-full object-cover object-top" style={{ filter: "brightness(0.4) saturate(0.8)" }} loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent opacity-80" />
          </div>
        )}
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="flex-1 text-left">
            <p className="font-sans font-bold text-[15px] text-ndfm-gold leading-snug">{item.label}</p>
            <p className="font-sans text-[11px] text-white/35">Ver hub completo</p>
          </div>
          <ChevronRight size={16} className="text-ndfm-gold/40 shrink-0" />
        </div>
      </button>
      {item.sub && (
        <div className="grid grid-cols-2 gap-1.5 pl-1">
          {item.sub.map((s) => (
            <button
              key={s.label}
              onClick={() => go(s.href)}
              className="text-left px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.04] font-sans text-[12px] text-white/55 hover:text-ndfm-gold hover:bg-ndfm-gold/5 active:scale-[0.97] transition-all"
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Hero copy helpers ── */
function getHeroTitle(label) {
  const map = {
    "CRECER": "Crece en tu fe",
    "CONECTAR": "Conecta con otros",
    "VIVIR": "Vive tu fe",
    "YO": "Tu espacio personal",
    "LÍDERES": "Centro de Liderazgo",
    "Ministerios": "Descubre tu llamado en NDFM",
    "Media": "Mensajes y Media",
    "Comunidad": "Nuestra Comunidad",
    "Discipulados": "Crece en tu fe",
    "Próximos Eventos": "No te pierdas nada",
    "Chat": "Conversa y comparte",
    "Próximos Pasos": "Tu camino en NDFM",
    "Red Apostólica FCD": "Red Ap. FCD",
    "Red Apostólica UCDH": "Red Ap. UCDH",
    "Planes de Lectura": "Lectura diaria",
    "Inicio": "Descubre NDFM",
    "Celebración Semanal": "Planifica la celebración",
  };
  return map[label] || label;
}

function getHeroSubtitle(label) {
  const map = {
    "CRECER": "Devocionales, clases y más",
    "CONECTAR": "Comunidad, oración y ministerios",
    "VIVIR": "Eventos, mensajes y media",
    "YO": "Perfil, notificaciones y ajustes",
    "LÍDERES": "Dashboard, reportes y herramientas",
    "Ministerios": "Cada persona tiene un propósito único",
    "Media": "Predicaciones, series y podcasts",
    "Comunidad": "Oración, noticias y directorio",
    "Discipulados": "Devocionales, rutas y retos",
    "Próximos Eventos": "Escuelas, fellowship y más",
    "Chat": "Chat, testimonios y fe",
    "Próximos Pasos": "Onboarding, mentoría y conexión",
    "Red Apostólica FCD": "El Diseño de Hijos del Padre",
    "Red Apostólica UCDH": "Una Casa de Hijos",
    "Planes de Lectura": "Planes guiados para tu crecimiento",
    "Inicio": "Virtual Tour y equipo apostólico",
    "Celebración Semanal": "Servicio, A/V y producción",
  };
  return map[label] || "";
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
    "/sermon-assistant": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=60",
    "/service-planner": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/av-team": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&q=60",
    "/production-team": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&q=60",
    "/floor-managers": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=60",
    "/lumina": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60",
    "/leaders-dashboard": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
    "/leaders-hub": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/tareas": "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60",
    "/people-crm": "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60",
    "/admin/centro": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=60",
    "/admin/reportes": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=60",
    "/guarderia": "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60",
    "/campus": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60",
    "/mis-envios": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=60",
  };
  const base = href.split("?")[0];
  return map[base] || map[href] || null;
}