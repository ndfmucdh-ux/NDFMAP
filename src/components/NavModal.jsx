import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import NavModalCard from "./NavModalCard";

/*
 * NavModal — Centered floating card with hero header.
 * Drag handle at top for iOS-native swipe-down-to-dismiss.
 * Card is always centered (never stuck to bottom).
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
  "CRECER": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60",
  "CONECTAR": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
  "VIVIR": "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
  "YO": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=60",
  "LÍDERES": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=60",
};

/* ── Per-item metadata with semantic images ── */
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
  "/galeria": { sub: "Fotos y videos", tag: "Galería", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60" },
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
  "/leaders-dashboard": { sub: "Panel de líderes", tag: "Dashboard", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/leaders-hub": { sub: "Hub de líderes", tag: "Líderes", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/people-crm": { sub: "Gestión de personas", tag: "CRM", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/admin/centro": { sub: "Panel administrativo", tag: "Admin", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/admin/reportes": { sub: "Reportes y estadísticas", tag: "Reportes", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/guarderia": { sub: "Gestión de guardería", tag: "Nursery", img: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60" },
  "/campus": { sub: "Multi-campus", tag: "Campus", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/perfil": { sub: "Tu perfil NDFM", tag: "Perfil", img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=60" },
  "/notificaciones": { sub: "Tus notificaciones", tag: "Alertas", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/changelog": { sub: "Novedades de la app", tag: "Changelog", img: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60" },
};

/* Fallback image for items not in ITEM_META */
const FALLBACK_IMG = "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60";

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const savedScrollY = useRef(0);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* Swipe-to-dismiss — only from the drag handle zone */
  const scrollRef = useRef(null);
  const dragStartY = useRef(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragging = useRef(false);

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
    const b = document.body;
    b.style.position = "fixed";
    b.style.top = `-${savedScrollY.current}px`;
    b.style.left = "0";
    b.style.right = "0";
    b.style.overflow = "hidden";
    return () => {
      b.style.position = "";
      b.style.top = "";
      b.style.left = "";
      b.style.right = "";
      b.style.overflow = "";
      window.scrollTo(0, savedScrollY.current);
    };
  }, [isOpen]);

  /* Drag handle touch handlers — isolated from scroll area */
  const handleDragStart = useCallback((e) => {
    dragStartY.current = e.touches[0].clientY;
    dragging.current = true;
  }, []);

  const handleDragMove = useCallback((e) => {
    if (!dragging.current) return;
    const diff = e.touches[0].clientY - dragStartY.current;
    if (diff < 0) return; // only downward
    e.preventDefault();
    setDragOffset(diff);
  }, []);

  const handleDragEnd = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    if (dragOffset > 80) {
      setDragOffset(500);
      setTimeout(onClose, 180);
    } else {
      setDragOffset(0);
    }
  }, [dragOffset, onClose]);

  const handleNavigate = (href) => {
    onClose();
    setTimeout(() => { navigate(href); window.scrollTo({ top: 0 }); }, 150);
  };

  if (!mounted) return null;

  const filteredItems = items ? items.filter(i => i.type !== "section") : [];
  const hero = heroImage || HERO_IMAGES[label] || "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60";

  const yOffset = visible ? dragOffset : 50;
  const opacity = visible ? Math.max(0.2, 1 - dragOffset / 400) : 0;
  const scale = visible ? Math.max(0.9, 1 - dragOffset / 2500) : 0.94;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[100]"
        onClick={onClose}
        style={{
          background: "rgba(0,0,0,0.72)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />

      {/* Card — always vertically + horizontally centered */}
      <div
        className="fixed z-[101] inset-0 flex items-center justify-center px-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-[520px] rounded-3xl overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
          style={{
            maxHeight: "min(80vh, 680px)",
            background: "linear-gradient(180deg, #1E1B18 0%, #141210 100%)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.7), 0 0 0 0.5px rgba(209,171,92,0.12)",
            transform: `translateY(${yOffset}px) scale(${scale})`,
            opacity,
            transition: dragging.current
              ? "none"
              : "transform 0.38s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.28s ease-out",
          }}
        >
          {/* ── Drag Handle Zone ── swipe here to dismiss */}
          <div
            className="shrink-0 relative"
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
            style={{ touchAction: "none" }}
          >
            {/* Visible grab bar */}
            <div className="absolute top-0 left-0 right-0 z-20 flex justify-center pt-2.5">
              <div className="w-10 h-[5px] rounded-full bg-white/20" />
            </div>

            {/* Hero image */}
            <div className="h-[130px] w-full overflow-hidden relative">
              <img
                src={hero}
                alt=""
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.45)" }}
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#1E1B18]" />

              {/* Label overlay */}
              <div className="absolute bottom-0 left-0 right-0 px-5 pb-3">
                <span className="font-sans text-[9px] font-bold tracking-[2.5px] text-ndfm-gold/80 uppercase">
                  {label}
                </span>
                <h2 className="font-serif font-bold text-[18px] text-white leading-tight mt-0.5">
                  {label}
                </h2>
              </div>
            </div>

            {/* Logo + close — on top of hero */}
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-7">
              <div className="w-8 h-8 rounded-lg overflow-hidden ring-1 ring-white/20 shrink-0">
                <img
                  src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                  alt="NDFM" className="w-full h-full object-cover"
                />
              </div>
              <button
                onClick={onClose}
                className="font-sans text-[14px] font-semibold text-ndfm-gold active:opacity-60 transition-opacity"
                style={{ minHeight: 44, minWidth: 44, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                Cerrar
              </button>
            </div>
          </div>

          {/* ── Scrollable list ── independent from drag handle */}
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
                // Ensure every item has an image
                const itemWithImg = { ...meta };
                if (!itemWithImg.img) itemWithImg.img = item.image || FALLBACK_IMG;
                if (!itemWithImg.sub) itemWithImg.sub = "";
                if (!itemWithImg.tag) itemWithImg.tag = "";

                return (
                  <NavModalCard
                    key={`${item.label}-${item.href}-${idx}`}
                    item={item}
                    meta={itemWithImg}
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