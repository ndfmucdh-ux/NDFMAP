import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import NavModalCard from "./NavModalCard";

/*
 * NavModal — Centered floating card (not bottom sheet).
 * Hero image header, iOS swipe-down-to-dismiss, proper touch isolation.
 */

/* ── Hero images per category ── */
const HERO_IMAGES = {
  "Inicio": "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&q=60",
  "Red Apostólica FCD": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
  "Red Apostólica UCDH": "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
  "Planes de Lectura": "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=800&q=60",
  "Media": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
  "Próximos Eventos": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=60",
  "Ministerios": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
  "Discipulados": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
  "Próximos Pasos": "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=800&q=60",
  "Notas": "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=60",
  "Sembrar": "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=60",
  "Chat": "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=800&q=60",
  "Comunidad": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
  "Datos Compartidos": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=60",
  "Tareas": "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&q=60",
  "Celebración Semanal": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
  "La Biblia": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
  "Planea Tu Visita": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
  "Oración": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800&q=60",
  "Devocional": "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=800&q=60",
  // Nav desktop labels
  "CRECER": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
  "CONECTAR": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
  "VIVIR": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
  "YO": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=60",
  "LÍDERES": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=60",
};

/* ── Per-item metadata ── */
const ITEM_META = {
  "/virtual-tour": { sub: "Conoce nuestras instalaciones", tag: "Experiencia", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60" },
  "/equipo-ministerial": { sub: "Pastores y líderes", tag: "Liderazgo", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/directorio-talentos": { sub: "Dones y talentos", tag: "Comunidad", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/red-fcd": { sub: "Fuente de Cielos Abiertos", tag: "Red FCD", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png" },
  "/directorio-fcd": { sub: "Campus y líderes FCD", tag: "Directorio", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/apostoles": { sub: "Fundador de FCD", tag: "Apóstol", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/ap-claribel-mojica": { sub: "Co-fundadora de FCD", tag: "Apóstol", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/red-ucdh": { sub: "Una Casa de Hijos", tag: "Red UCDH", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png" },
  "/ap-danny-soria": { sub: "Fundador de UCDH", tag: "Apóstol", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/ap-damaris-soria": { sub: "Co-fundadora de UCDH", tag: "Apóstol", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/planes-lectura": { sub: "Lee la Biblia con propósito", tag: "Biblia", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=400&q=60" },
  "/blog-predicaciones": { sub: "Resúmenes IA, video y audio", tag: "Sermones", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/series-predicaciones": { sub: "Series por tema", tag: "Series", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/predicadores": { sub: "Perfiles y mensajes", tag: "Predicadores", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/audio-sermones": { sub: "Apple Podcasts · Spotify", tag: "Podcast", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/galeria": { sub: "Fotos y videos de servicios", tag: "Galería", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60" },
  "/transmision": { sub: "En vivo cada domingo", tag: "En Vivo", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/categorias-eventos": { sub: "Escuelas, fellowship y más", tag: "Eventos", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/calendario": { sub: "Todos los eventos", tag: "Calendario", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/checkin": { sub: "Registro QR", tag: "Check-In", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/superkids": { sub: "Ministerio para niños", tag: "SuperKids", img: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60" },
  "/youthverse": { sub: "Generación radical", tag: "Jóvenes", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/hijas-del-rey": { sub: "Mujeres de fe", tag: "Mujeres", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/hijos-del-rey": { sub: "Carácter y liderazgo", tag: "Hombres", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/matrimonios": { sub: "Herramientas para parejas", tag: "Matrimonios", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/casas-de-vida": { sub: "Grupos en hogares", tag: "Casas", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/casa-dashboard": { sub: "Panel para líderes", tag: "Dashboard", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/voluntarios": { sub: "Sirve en NDFM", tag: "Voluntarios", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/panel-voluntarios": { sub: "Admin de turnos", tag: "Admin", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/devocionales": { sub: "Reflexión diaria", tag: "Devocional", img: "https://images.unsplash.com/photo-1455390582262-044cdead27d8?w=400&q=60" },
  "/rutas": { sub: "Aprendizaje paso a paso", tag: "Rutas", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/retos": { sub: "Desafíos semanales", tag: "Retos", img: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
  "/clases-discipulado": { sub: "Lecciones interactivas", tag: "Clases", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/biblioteca": { sub: "Videos, PDFs y recursos", tag: "Biblioteca", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/mis-descargas": { sub: "Contenido offline", tag: "Offline", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/primeros-pasos-hub": { sub: "Todo para nuevos", tag: "Bienvenida", img: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
  "/onboarding": { sub: "Proceso de bienvenida", tag: "Inicio", img: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
  "/nuevos-creyentes": { sub: "Tu camino con Cristo", tag: "Fe", img: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
  "/visita": { sub: "Planea tu primera visita", tag: "Visita", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/mentoria": { sub: "Mentoría 1-a-1", tag: "Mentoría", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/ministerio-mentores": { sub: "Mentores especializados", tag: "Mentores", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/notas": { sub: "Lo que Dios te habla", tag: "Notas", img: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&q=60" },
  "/donaciones": { sub: "Diezmos y ofrendas", tag: "Dar", img: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400&q=60" },
  "/sanctuary": { sub: "Fe que se viste", tag: "Tienda", img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=60" },
  "/tienda-fcd": { sub: "Productos FCD", tag: "Tienda", img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=60" },
  "/mis-envios": { sub: "Rastrea tus pedidos", tag: "Envíos", img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=60" },
  "/chat": { sub: "Chat en tiempo real", tag: "Chat", img: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=400&q=60" },
  "/muro-de-fe": { sub: "Palabras de aliento", tag: "Muro", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/testimonios": { sub: "El poder de Dios", tag: "Testimonios", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/suscripciones": { sub: "Tus suscripciones", tag: "Suscripciones", img: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400&q=60" },
  "/canal-oracion": { sub: "Oración en vivo", tag: "Oración", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60" },
  "/oracion": { sub: "Intercesión comunitaria", tag: "Oración", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60" },
  "/circulos-oracion": { sub: "Grupos intercesores", tag: "Círculos", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60" },
  "/peticiones": { sub: "Peticiones de oración", tag: "Peticiones", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=60" },
  "/noticias": { sub: "Anuncios", tag: "Noticias", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/directorio": { sub: "Directorio de miembros", tag: "Directorio", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/encuestas": { sub: "Tu voz importa", tag: "Encuestas", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/formularios": { sub: "Inscripción", tag: "Formularios", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/chat-pastoral": { sub: "Comunicación privada", tag: "Pastoral", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/testimonios-multimedia": { sub: "Video testimonios", tag: "Video", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60" },
  "/shared-data": { sub: "Recursos del equipo", tag: "Datos", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/tareas": { sub: "Pendientes", tag: "Tareas", img: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60" },
  "/lumina": { sub: "IA para servicios", tag: "Lumina", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/service-planner": { sub: "Orden del servicio", tag: "Planner", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/av-team": { sub: "Audio e iluminación", tag: "A/V", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/production-team": { sub: "Slides y cámaras", tag: "Producción", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/floor-managers": { sub: "Ujeres y flujo", tag: "Floor", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/biblia": { sub: "Estudio profundo", tag: "Biblia", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/sermones-fcd": { sub: "Mensajes FCD", tag: "FCD", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/sermones-ucdh": { sub: "Mensajes UCDH", tag: "UCDH", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/multi-site-fcd": { sub: "Campus FCD global", tag: "Multi-Site", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/multi-site-ucdh": { sub: "Campus UCDH global", tag: "Multi-Site", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/gather": { sub: "Encuentro especial", tag: "Fellowship", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/universidad": { sub: "Escuela Dimensiones", tag: "Universidad", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
};

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const savedScrollY = useRef(0);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* Swipe-to-dismiss state */
  const cardRef = useRef(null);
  const scrollRef = useRef(null);
  const dragStartY = useRef(0);
  const dragCurrentY = useRef(0);
  const isDragging = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);

  /* Mount/unmount */
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setDragOffset(0);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    } else {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), 340);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  /* Escape key */
  useEffect(() => {
    if (!isOpen) return;
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [isOpen, onClose]);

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

  /* Swipe-down gesture handlers */
  const onTouchStart = useCallback((e) => {
    // Only allow swipe when scrolled to top
    const scroll = scrollRef.current;
    if (scroll && scroll.scrollTop > 5) return;
    dragStartY.current = e.touches[0].clientY;
    dragCurrentY.current = e.touches[0].clientY;
    isDragging.current = true;
  }, []);

  const onTouchMove = useCallback((e) => {
    if (!isDragging.current) return;
    const y = e.touches[0].clientY;
    const diff = y - dragStartY.current;
    if (diff < 0) { isDragging.current = false; setDragOffset(0); return; }
    dragCurrentY.current = y;
    setDragOffset(diff);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!isDragging.current) { setDragOffset(0); return; }
    isDragging.current = false;
    const diff = dragCurrentY.current - dragStartY.current;
    if (diff > 80) {
      setDragOffset(400);
      setTimeout(onClose, 150);
    } else {
      setDragOffset(0);
    }
  }, [onClose]);

  const handleNavigate = (href) => {
    onClose();
    setTimeout(() => { navigate(href); window.scrollTo({ top: 0 }); }, 150);
  };

  if (!mounted) return null;

  const filteredItems = items ? items.filter(i => i.type !== "section") : [];
  const hero = heroImage || HERO_IMAGES[label] || "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60";

  const cardTranslate = visible ? dragOffset : 40;
  const cardOpacity = visible ? Math.max(0.3, 1 - dragOffset / 400) : 0;
  const cardScale = visible ? Math.max(0.92, 1 - dragOffset / 2000) : 0.95;

  return (
    <>
      {/* Backdrop — only closes on click, does NOT capture touch scroll */}
      <div
        className="fixed inset-0 z-[100]"
        onClick={onClose}
        style={{
          background: "rgba(0,0,0,0.72)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.3s ease",
          touchAction: "none",
        }}
      />

      {/* Centered Card */}
      <div
        ref={cardRef}
        className="fixed z-[101] inset-0 flex items-center justify-center pointer-events-none px-4 md:px-0"
        style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div
          className="pointer-events-auto w-full max-w-[520px] rounded-3xl overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{
            maxHeight: "min(82vh, 680px)",
            background: "linear-gradient(180deg, #1E1B18 0%, #141210 100%)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.7), 0 0 0 0.5px rgba(209,171,92,0.12)",
            transform: `translateY(${cardTranslate}px) scale(${cardScale})`,
            opacity: cardOpacity,
            transition: isDragging.current
              ? "none"
              : "transform 0.38s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.28s ease-out",
          }}
        >
          {/* Header with hero image */}
          <div className="shrink-0 relative">
            {/* Hero image */}
            <div className="h-[140px] w-full overflow-hidden relative">
              <img
                src={hero}
                alt=""
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.5)" }}
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#1E1B18]" />

              {/* Overlay: label + tag */}
              <div className="absolute bottom-0 left-0 right-0 px-5 pb-3">
                <span className="font-sans text-[9px] font-bold tracking-[2.5px] text-ndfm-gold/80 uppercase">
                  {label}
                </span>
                <h2 className="font-serif font-bold text-[20px] text-white leading-tight mt-0.5">
                  {label}
                </h2>
              </div>
            </div>

            {/* Title bar — sits on top of hero */}
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-3">
              <div className="w-8 h-8 rounded-lg overflow-hidden ring-1 ring-white/20 shrink-0">
                <img
                  src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                  alt="NDFM" className="w-full h-full object-cover"
                />
              </div>
              <button
                onClick={onClose}
                className="font-sans text-[14px] font-semibold text-ndfm-gold active:opacity-60 transition-opacity px-2 py-1"
                style={{ minHeight: 44, minWidth: 44, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                Cerrar
              </button>
            </div>
          </div>

          {/* Scrollable list */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 pb-6"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: "contain",
              touchAction: "pan-y",
            }}
          >
            <div className="space-y-1.5 pt-2">
              {filteredItems.map((item, idx) => {
                const baseHref = (item.href || "").split("?")[0];
                const meta = ITEM_META[baseHref] || {};
                const isActive = location.pathname === baseHref;

                return (
                  <NavModalCard
                    key={`${item.label}-${item.href}`}
                    item={item}
                    meta={meta}
                    isActive={isActive}
                    index={idx}
                    visible={visible}
                    onNavigate={handleNavigate}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}