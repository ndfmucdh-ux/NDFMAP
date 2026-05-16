import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import NavModalCard from "./NavModalCard";

/*
 * NavModal — iOS-style bottom sheet with:
 *  • Spring-physics swipe-to-dismiss (handle + full sheet)
 *  • Velocity-based fast dismiss
 *  • Frosted-glass backdrop + sheet
 *  • Scale + opacity entrance like UIKit sheet presentation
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

const FALLBACK_IMG = "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60";

/* Spring physics: CSS transition that mimics UIKit's default spring */
const SPRING = "transform 0.52s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.32s ease";
const DISMISS_SPRING = "transform 0.3s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.22s ease";

/* Velocity threshold — pixels/ms for fast swipe */
const VELOCITY_THRESHOLD = 0.5;
/* Distance threshold for slow drag dismiss */
const DISTANCE_THRESHOLD = 120;

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const savedScrollY = useRef(0);
  const scrollRef = useRef(null);

  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | entering | open | dismissing
  const [dragY, setDragY] = useState(0);

  /* Touch tracking refs */
  const touchState = useRef({
    startY: 0,
    startTime: 0,
    lastY: 0,
    lastTime: 0,
    active: false,
    fromHandle: false,
  });

  /* ── Lifecycle: mount → enter → open, close → dismiss → unmount ── */
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setDragY(0);
      setPhase("entering");
      // Double rAF for paint then animate
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase("open")));
    } else if (phase !== "idle") {
      setPhase("dismissing");
      const t = setTimeout(() => { setPhase("idle"); setMounted(false); }, 380);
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

  /* iOS body scroll lock */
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

  /* ── Touch handlers for swipe-to-dismiss ── */
  const onTouchStart = useCallback((e) => {
    const scrollEl = scrollRef.current;
    const isHandle = e.target.closest("[data-drag-handle]");
    // Allow swipe from handle always, or from scroll area only when scrolled to top
    if (!isHandle && scrollEl && scrollEl.scrollTop > 2) return;

    const t = e.touches[0];
    touchState.current = {
      startY: t.clientY,
      startTime: Date.now(),
      lastY: t.clientY,
      lastTime: Date.now(),
      active: true,
      fromHandle: !!isHandle,
    };
  }, []);

  const onTouchMove = useCallback((e) => {
    const ts = touchState.current;
    if (!ts.active) return;
    const y = e.touches[0].clientY;
    const diff = y - ts.startY;

    // Only allow downward drag
    if (diff < 0) {
      ts.active = false;
      setDragY(0);
      return;
    }

    // Prevent scroll while dragging sheet
    e.preventDefault();

    // Track for velocity calc
    ts.lastY = y;
    ts.lastTime = Date.now();

    // Rubber-band effect: diminishing returns past threshold
    const dampened = diff < DISTANCE_THRESHOLD
      ? diff
      : DISTANCE_THRESHOLD + (diff - DISTANCE_THRESHOLD) * 0.35;

    setDragY(dampened);
  }, []);

  const onTouchEnd = useCallback(() => {
    const ts = touchState.current;
    if (!ts.active) { setDragY(0); return; }
    ts.active = false;

    const totalDiff = ts.lastY - ts.startY;
    const elapsed = Math.max(1, ts.lastTime - ts.startTime);
    const velocity = totalDiff / elapsed; // px/ms

    // Dismiss if fast swipe OR dragged far enough
    if (velocity > VELOCITY_THRESHOLD || totalDiff > DISTANCE_THRESHOLD) {
      setDragY(window.innerHeight);
      setTimeout(onClose, 200);
    } else {
      // Snap back with spring
      setDragY(0);
    }
  }, [onClose]);

  const handleNavigate = (href) => {
    onClose();
    setTimeout(() => { navigate(href); window.scrollTo({ top: 0 }); }, 180);
  };

  if (!mounted) return null;

  const filteredItems = items ? items.filter(i => i.type !== "section") : [];
  const hero = heroImage || HERO_IMAGES[label] || FALLBACK_IMG;

  const isActive = touchState.current.active;
  const isOpen_ = phase === "open";
  const isDismissing = phase === "dismissing";

  /* Sheet transform */
  let sheetY, sheetOpacity, sheetScale, transition;
  if (isActive && dragY > 0) {
    // Dragging — no transition, direct tracking
    sheetY = dragY;
    sheetOpacity = Math.max(0.15, 1 - dragY / 500);
    sheetScale = Math.max(0.92, 1 - dragY / 3000);
    transition = "none";
  } else if (isDismissing || dragY > DISTANCE_THRESHOLD) {
    sheetY = window.innerHeight;
    sheetOpacity = 0;
    sheetScale = 0.9;
    transition = DISMISS_SPRING;
  } else if (isOpen_ && dragY === 0) {
    sheetY = 0;
    sheetOpacity = 1;
    sheetScale = 1;
    transition = SPRING;
  } else {
    // entering
    sheetY = 60;
    sheetOpacity = 0;
    sheetScale = 0.92;
    transition = SPRING;
  }

  /* Backdrop opacity tracks sheet */
  const backdropOpacity = isOpen_ ? Math.max(0, 1 - dragY / 400) : isDismissing ? 0 : 0;

  return (
    <>
      {/* ── Frosted Backdrop ── */}
      <div
        className="fixed inset-0 z-[100]"
        onClick={onClose}
        style={{
          background: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          opacity: backdropOpacity,
          transition: isActive ? "none" : "opacity 0.35s ease",
        }}
      />

      {/* ── Sheet Container ── */}
      <div
        className="fixed z-[101] inset-0 flex items-end justify-center"
        onClick={onClose}
        style={{
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div
          className="w-full max-w-[520px] flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{
            maxHeight: "min(88vh, 720px)",
            borderRadius: "24px 24px 0 0",
            background: "linear-gradient(180deg, rgba(32,28,24,0.97) 0%, rgba(18,16,14,0.98) 100%)",
            boxShadow: "0 -8px 60px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(209,171,92,0.1), inset 0 1px 0 rgba(255,255,255,0.04)",
            backdropFilter: "blur(40px) saturate(200%)",
            WebkitBackdropFilter: "blur(40px) saturate(200%)",
            transform: `translateY(${sheetY}px) scale(${sheetScale})`,
            transformOrigin: "bottom center",
            opacity: sheetOpacity,
            transition,
            willChange: "transform, opacity",
          }}
        >
          {/* ── Drag Handle ── */}
          <div
            data-drag-handle="true"
            className="shrink-0 flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
            style={{ touchAction: "none" }}
          >
            <div className="w-10 h-[5px] rounded-full bg-white/25" />
          </div>

          {/* ── Hero Header ── */}
          <div className="shrink-0 relative mx-3 rounded-2xl overflow-hidden" data-drag-handle="true" style={{ touchAction: "none" }}>
            <div className="h-[120px] w-full overflow-hidden relative">
              <img
                src={hero}
                alt=""
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.4) saturate(1.2)" }}
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[rgba(32,28,24,0.95)]" />

              {/* Label */}
              <div className="absolute bottom-0 left-0 right-0 px-4 pb-3">
                <span className="font-sans text-[8px] font-bold tracking-[3px] text-ndfm-gold/70 uppercase">
                  Explorar
                </span>
                <h2 className="font-serif font-bold text-[19px] text-white leading-tight mt-0.5">
                  {label}
                </h2>
              </div>

              {/* Close button — top right */}
              <button
                onClick={onClose}
                className="absolute top-2.5 right-2.5 font-sans text-[13px] font-semibold text-ndfm-gold/90 active:opacity-50 transition-opacity bg-black/30 backdrop-blur-md rounded-full px-3.5 py-1.5"
                style={{ WebkitBackdropFilter: "blur(12px)", minHeight: 36, minWidth: 36 }}
              >
                Cerrar
              </button>
            </div>
          </div>

          {/* ── Scrollable Items ── */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 pb-8 mt-2"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: "contain",
              touchAction: "pan-y",
            }}
          >
            <div className="space-y-1.5">
              {filteredItems.map((item, idx) => {
                const baseHref = (item.href || "").split("?")[0];
                const rawMeta = ITEM_META[baseHref] || {};
                const meta = {
                  img: rawMeta.img || item.image || FALLBACK_IMG,
                  sub: rawMeta.sub || "",
                  tag: rawMeta.tag || "",
                };
                const active = location.pathname === baseHref;

                return (
                  <NavModalCard
                    key={`${item.label}-${item.href}-${idx}`}
                    item={item}
                    meta={meta}
                    isActive={active}
                    index={idx}
                    visible={isOpen_}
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