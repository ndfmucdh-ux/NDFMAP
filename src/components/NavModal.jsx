import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import NavModalCard from "./NavModalCard";
import { nativeHaptics } from "@/lib/native";

/*
 * NavModal — iOS-style centered sheet with:
 *  • Spring-physics rAF dismiss (velocity-boosted)
 *  • Proper max-w-md centering via left-1/2 translate
 *  • overscroll-behavior: contain + iOS body scroll lock
 *  • Frosted-glass backdrop + sheet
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
  "/transmision": { sub: "En vivo cada domingo", tag: "En Vivo", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60" },
  "/virtual-tour": { sub: "Conoce nuestras instalaciones", tag: "Experiencia", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60" },
  "/equipo-ministerial": { sub: "Pastores y líderes", tag: "Liderazgo", img: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=400&q=60" },
  "/directorio-talentos": { sub: "Dones y talentos", tag: "Comunidad", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/red-fcd": { sub: "Fuente de Cielos Abiertos", tag: "Red FCD", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png" },
  "/directorio-fcd": { sub: "Campus y líderes FCD", tag: "Directorio", img: "https://images.unsplash.com/photo-1577495508048-b635879837f1?w=400&q=60" },
  "/apostoles": { sub: "Fundador de FCD", tag: "Apóstol", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg" },
  "/ap-claribel-mojica": { sub: "Co-fundadora de FCD", tag: "Apóstol", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg" },
  "/red-ucdh": { sub: "Una Casa de Hijos", tag: "Red UCDH", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png" },
  "/ap-danny-soria": { sub: "Fundador de UCDH", tag: "Apóstol", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e0c915473_IMG_1359.JPG" },
  "/ap-damaris-soria": { sub: "Co-fundadora de UCDH", tag: "Apóstol", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8c9e47d61_IMG_5126.jpg" },
  "/planes-lectura": { sub: "Lee la Biblia con propósito", tag: "Biblia", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=400&q=60" },
  "/blog-predicaciones": { sub: "Resúmenes IA, video y audio", tag: "Sermones", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/series-predicaciones": { sub: "Series por tema", tag: "Series", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/predicadores": { sub: "Perfiles y mensajes", tag: "Predicadores", img: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/45f140b21_IMG_4099.jpg" },
  "/audio-sermones": { sub: "Apple Podcasts · Spotify", tag: "Podcast", img: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60" },
  "/galeria": { sub: "Fotos y videos", tag: "Galería", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=60" },
  "/categorias-eventos": { sub: "Escuelas, fellowship y más", tag: "Eventos", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/calendario": { sub: "Todos los eventos", tag: "Calendario", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/checkin": { sub: "Registro QR", tag: "Check-In", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/superkids": { sub: "Ministerio para niños", tag: "SuperKids", img: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60" },
  "/youthverse": { sub: "Generación radical", tag: "Jóvenes", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/hijas-del-rey": { sub: "Mujeres de fe", tag: "Mujeres", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/hijos-del-rey": { sub: "Carácter y liderazgo", tag: "Hombres", img: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60" },
  "/matrimonios": { sub: "Herramientas para parejas", tag: "Matrimonios", img: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=60" },
  "/casas-de-vida": { sub: "Grupos en hogares", tag: "Casas", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/casa-dashboard": { sub: "Panel para líderes", tag: "Dashboard", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/voluntarios": { sub: "Sirve en NDFM", tag: "Voluntarios", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/panel-voluntarios": { sub: "Admin de turnos", tag: "Admin", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/devocionales": { sub: "Reflexión diaria", tag: "Devocional", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/rutas": { sub: "Aprendizaje paso a paso", tag: "Rutas", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/retos": { sub: "Desafíos semanales", tag: "Retos", img: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
  "/clases-discipulado": { sub: "Lecciones interactivas", tag: "Clases", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/biblioteca": { sub: "Videos, PDFs y recursos", tag: "Biblioteca", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/mis-descargas": { sub: "Contenido offline", tag: "Offline", img: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&q=60" },
  "/primeros-pasos-hub": { sub: "Todo para nuevos", tag: "Bienvenida", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60" },
  "/onboarding": { sub: "Proceso de bienvenida", tag: "Inicio", img: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&q=60" },
  "/nuevos-creyentes": { sub: "Tu camino con Cristo", tag: "Fe", img: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=60" },
  "/visita": { sub: "Planea tu primera visita", tag: "Visita", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=60" },
  "/mentoria": { sub: "Mentoría 1-a-1", tag: "Mentoría", img: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&q=60" },
  "/ministerio-mentores": { sub: "Mentores especializados", tag: "Mentores", img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=60" },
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
  "/miembros": { sub: "Todos los miembros NDFM", tag: "Miembros", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/encuestas": { sub: "Tu voz importa", tag: "Encuestas", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/formularios": { sub: "Inscripción", tag: "Formularios", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/chat-pastoral": { sub: "Comunicación privada", tag: "Pastoral", img: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=400&q=60" },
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
  "/asistente-ia": { sub: "IA pastoral", tag: "Asistente", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&q=60" },
  "/guarderia": { sub: "Gestión de guardería", tag: "Nursery", img: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=60" },
  "/admin/analisis": { sub: "Análisis avanzado", tag: "Analítica", img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=60" },
  "/admin/pastoral": { sub: "Cuidado pastoral", tag: "Pastoral", img: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=400&q=60" },
  "/admin/planificador": { sub: "Planifica eventos", tag: "Planificador", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=60" },
  "/admin/crecimiento": { sub: "Métricas de crecimiento", tag: "Crecimiento", img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=60" },
  "/admin/tienda": { sub: "Admin de tienda", tag: "Tienda", img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=60" },
  "/leaders-dashboard": { sub: "Panel de líderes", tag: "Dashboard", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/leaders-hub": { sub: "Hub de líderes", tag: "Líderes", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/people-crm": { sub: "Gestión de personas", tag: "CRM", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/admin/centro": { sub: "Panel administrativo", tag: "Admin", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/admin/reportes": { sub: "Reportes y estadísticas", tag: "Reportes", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=60" },
  "/campus": { sub: "Multi-campus", tag: "Campus", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/perfil": { sub: "Tu perfil NDFM", tag: "Perfil", img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=60" },
  "/notificaciones": { sub: "Tus notificaciones", tag: "Alertas", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=60" },
  "/changelog": { sub: "Novedades de la app", tag: "Changelog", img: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&q=60" },
};

const FALLBACK_IMG = "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&q=60";

/* ── Spring physics constants — tuned for buttery-smooth iOS feel ── */
const SPRING_STIFFNESS = 0.065;
const SPRING_DAMPING = 0.88;
const VELOCITY_THRESHOLD = 0.45; // px/ms — lower = easier to flick-dismiss
const DISTANCE_THRESHOLD = 120;  // px — lower = less drag needed to dismiss

/* CSS spring for open animation */
const OPEN_SPRING = "transform 0.48s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.3s ease";

export default function NavModal({ isOpen, onClose, label, items, heroImage, heroImagePos }) {
  const navigate = useNavigate();
  const location = useLocation();
  const savedScrollY = useRef(0);
  const scrollRef = useRef(null);
  const sheetRef = useRef(null);
  const animFrame = useRef(null);

  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | entering | open | dismissing

  /* Spring physics state — kept in ref for rAF performance */
  const spring = useRef({
    position: 0,      // current translateY
    velocity: 0,      // spring velocity
    target: 0,        // target position
    scale: 1,
    opacity: 1,
  });

  /* Touch tracking ref */
  const touch = useRef({
    startY: 0,
    lastY: 0,
    lastTime: 0,
    active: false,
    velocity: 0,
  });

  /* ── Apply transform directly to DOM for 60fps ── */
  const applyTransform = useCallback((y, scale, opacity) => {
    const el = sheetRef.current;
    if (!el) return;
    el.style.transform = `translateY(${y}px) scale(${scale})`;
    el.style.opacity = opacity;
  }, []);

  /* ── rAF spring animation loop (snap-back only) — critically-damped for zero bounce ── */
  const runSnapBack = useCallback(() => {
    const s = spring.current;
    const diff = 0 - s.position;
    s.velocity += diff * SPRING_STIFFNESS;
    s.velocity *= SPRING_DAMPING;
    s.position += s.velocity;

    // Clamp tiny oscillations to zero early — prevents micro-jitter
    if (Math.abs(s.position) < 0.3 && Math.abs(s.velocity) < 0.2) {
      s.position = 0;
      s.velocity = 0;
      applyTransform(0, 1, 1);
      return; // stop loop cleanly
    }

    const progress = Math.min(1, Math.max(0, s.position / 400));
    s.scale = 1 - progress * 0.08;
    s.opacity = Math.max(0, 1 - progress * 0.9);

    applyTransform(s.position, s.scale, s.opacity);
    animFrame.current = requestAnimationFrame(runSnapBack);
  }, [applyTransform]);

  /* ── Fast CSS dismiss (no spring — predictable 250ms) ── */
  const dismissSheet = useCallback(() => {
    cancelAnimationFrame(animFrame.current);
    const el = sheetRef.current;
    if (el) {
      el.style.transition = "transform 0.25s cubic-bezier(0.4, 0, 1, 1), opacity 0.18s ease";
      el.style.transform = "translateY(80px) scale(0.92)";
      el.style.opacity = "0";
    }
    // Tell parent to close after CSS transition completes
    setTimeout(onClose, 200);
  }, [onClose]);

  /* ── Lifecycle ── */
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setPhase("entering");
      const s = spring.current;
      s.position = 0;
      s.velocity = 0;
      s.scale = 1;
      s.opacity = 1;
      cancelAnimationFrame(animFrame.current);
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase("open")));
    } else if (phase !== "idle") {
      setPhase("dismissing");
      // Short timer — CSS dismiss is 250ms, unmount right after
      const t = setTimeout(() => { setPhase("idle"); setMounted(false); }, 280);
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

  /* ── iOS body scroll lock — position:fixed pattern ── */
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
      // Only restore if body is still locked (handleNavigate may have already unlocked)
      if (b.style.position === "fixed") {
        b.style.position = "";
        b.style.top = "";
        b.style.left = "";
        b.style.right = "";
        b.style.overflow = "";
        window.scrollTo(0, savedScrollY.current);
      }
    };
  }, [isOpen]);

  /* ── Touch handlers — handle always responds, even mid-animation ── */
  const onTouchStart = useCallback((e) => {
    const scrollEl = scrollRef.current;
    const isHandle = e.target.closest("[data-drag-handle]");
    // Handle ALWAYS responds; scroll area only when at top
    if (!isHandle && scrollEl && scrollEl.scrollTop > 2) return;

    // Cancel any running animation immediately — user takes control
    cancelAnimationFrame(animFrame.current);

    const y = e.touches[0].clientY;
    // Seed position from current spring state so grab feels continuous
    const currentPos = spring.current.position;
    touch.current = {
      startY: y - currentPos, // offset by current position for seamless grab
      lastY: y,
      lastTime: Date.now(),
      active: true,
      velocity: 0,
    };

    // Kill all CSS transitions instantly for 1:1 finger tracking
    if (sheetRef.current) sheetRef.current.style.transition = "none";
  }, []);

  const onTouchMove = useCallback((e) => {
    const t = touch.current;
    if (!t.active) return;

    const y = e.touches[0].clientY;
    const diff = y - t.startY;

    // Only allow downward drag
    if (diff < 0) {
      t.active = false;
      applyTransform(0, 1, 1);
      return;
    }

    // Prevent background scroll while dragging sheet
    e.preventDefault();

    // Velocity calculation
    const now = Date.now();
    const dt = now - t.lastTime || 16;
    t.velocity = (y - t.lastY) / dt;
    t.lastY = y;
    t.lastTime = now;

    // Smooth rubber-band with logarithmic dampening past threshold
    const dampened = diff < DISTANCE_THRESHOLD
      ? diff
      : DISTANCE_THRESHOLD + (diff - DISTANCE_THRESHOLD) * 0.3;

    const progress = Math.min(1, dampened / 350);
    const scale = Math.max(0.9, 1 - progress * 0.08);
    const opacity = Math.max(0.2, 1 - progress * 0.85);

    spring.current.position = dampened;
    applyTransform(dampened, scale, opacity);
  }, [applyTransform]);

  const onTouchEnd = useCallback(() => {
    const t = touch.current;
    if (!t.active) return;
    t.active = false;

    const totalDiff = t.lastY - t.startY;

    if (t.velocity > VELOCITY_THRESHOLD || totalDiff > DISTANCE_THRESHOLD) {
      // Dismiss — fast CSS transition, no spring
      dismissSheet();
    } else {
      // Snap back with spring physics — seed velocity from finger for natural feel
      spring.current.velocity = Math.max(t.velocity * -8, -15);
      runSnapBack();
    }
  }, [dismissSheet, runSnapBack]);

  const handleNavigate = useCallback((href) => {
    if (!href) return;
    nativeHaptics.impact('Light');
    cancelAnimationFrame(animFrame.current);

    // Manually undo body scroll lock BEFORE navigation to prevent
    // cleanup's window.scrollTo from firing during route change (causes iOS double-jump)
    const b = document.body;
    b.style.position = "";
    b.style.top = "";
    b.style.left = "";
    b.style.right = "";
    b.style.overflow = "";

    setPhase("idle");
    setMounted(false);
    onClose();
    navigate(href);
    window.scrollTo({ top: 0 });
  }, [onClose, navigate]);

  if (!mounted) return null;

  const filteredItems = items ? items.filter(i => i.type !== "section" && i.type !== "divider" && i.href) : [];
  const hero = heroImage || HERO_IMAGES[label] || FALLBACK_IMG;
  const isOpen_ = phase === "open";
  const isDismissing = phase === "dismissing";
  const isEntering = phase === "entering";

  /* Backdrop opacity */
  const backdropOpacity = isOpen_ ? 1 : 0;

  /* Sheet initial style (entering state handled by CSS, then rAF takes over) */
  const sheetStyle = {};
  if (isEntering) {
    sheetStyle.transform = "translateY(40px) scale(0.88)";
    sheetStyle.opacity = 0;
    sheetStyle.transition = "none";
  } else if (isOpen_) {
    sheetStyle.transform = "translateY(0px) scale(1)";
    sheetStyle.opacity = 1;
    sheetStyle.transition = OPEN_SPRING;
  } else if (isDismissing) {
    // CSS dismiss already applied imperatively via dismissSheet()
    // This is a fallback for backdrop-click / Escape / close-button dismiss
    sheetStyle.transform = "translateY(80px) scale(0.92)";
    sheetStyle.opacity = 0;
    sheetStyle.transition = "transform 0.25s cubic-bezier(0.4, 0, 1, 1), opacity 0.18s ease";
  }

  return (
    <>
      {/* ── iOS-style Frosted Backdrop — blurs actual page content ── */}
      <div
        className="fixed inset-0 z-[100]"
        onClick={onClose}
        style={{
          background: "rgba(18,16,14,0.35)",
          backdropFilter: "blur(40px) saturate(200%) brightness(0.7)",
          WebkitBackdropFilter: "blur(40px) saturate(200%) brightness(0.7)",
          opacity: backdropOpacity,
          transition: "opacity 0.22s ease",
          pointerEvents: isOpen_ ? "auto" : isDismissing ? "none" : "none",
        }}
      />

      {/* ── Sheet wrapper — centered with inset-x-0 + mx-auto ── */}
      <div
        className="fixed z-[101] inset-0 flex items-center justify-center"
        onClick={onClose}
        style={{ pointerEvents: isOpen_ ? "auto" : isDismissing ? "none" : "none" }}
      >
        <div
          ref={sheetRef}
          className="w-full max-w-[440px] mx-3 flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{
            maxHeight: "min(85vh, 720px)",
            borderRadius: 28,
            background: "linear-gradient(180deg, rgba(42,38,32,0.96) 0%, rgba(28,25,20,0.97) 100%)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.7), 0 0 0 0.5px rgba(209,171,92,0.18), inset 0 1px 0 rgba(255,255,255,0.06)",
            backdropFilter: "blur(40px) saturate(200%)",
            WebkitBackdropFilter: "blur(40px) saturate(200%)",
            transformOrigin: "center center",
            willChange: "transform, opacity",
            touchAction: "none",
            ...sheetStyle,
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

          {/* ── Impactful Hero Header — edge-to-edge inside sheet ── */}
          <div className="shrink-0 relative mx-2 rounded-2xl overflow-hidden" data-drag-handle="true" style={{ touchAction: "none" }}>
            <div className="h-[140px] w-full overflow-hidden relative">
              <img
                src={hero}
                alt=""
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.8) saturate(1.4)", animation: "heroScaleIn 0.8s ease-out both", objectPosition: heroImagePos || 'center 30%' }}
                loading="eager"
              />
              {/* Rich gradient overlay */}
              <div className="absolute inset-0" style={{
                background: "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0) 30%, rgba(42,38,32,0.5) 70%, rgba(42,38,32,0.95) 100%)"
              }} />

              {/* Label — elevated with gold accent line */}
              <div className="absolute bottom-0 left-0 right-0 px-5 pb-3.5">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-5 h-px bg-ndfm-gold/50" />
                  <span className="font-sans text-[8px] font-bold tracking-[3px] text-ndfm-gold/80 uppercase">
                    Explorar
                  </span>
                </div>
                <h2 className="font-serif font-bold text-[22px] text-white leading-tight">
                  {label}
                </h2>
              </div>

              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 font-sans text-[13px] font-semibold text-ndfm-gold/90 active:opacity-50 transition-opacity bg-black/30 backdrop-blur-md rounded-full px-3.5 py-1.5"
                style={{ WebkitBackdropFilter: "blur(12px)", minHeight: 36, minWidth: 36 }}
              >
                Cerrar
              </button>
            </div>
          </div>

          {/* ── Scrollable Items — overscroll contained ── */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-2 pb-8 mt-2"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: "contain",
              touchAction: "pan-y",
              scrollbarWidth: "none",
            }}
          >
            <div className="space-y-1.5">
              {filteredItems.map((item, idx) => {
                const baseHref = (item.href || "").split("?")[0];
                const rawMeta = ITEM_META[baseHref] || {};
                const meta = {
                  img: rawMeta.img || item.image || hero || FALLBACK_IMG,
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