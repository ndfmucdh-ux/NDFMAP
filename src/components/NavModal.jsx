import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X, Search, Users, User } from "lucide-react";
import NavModalCard from "./NavModalCard";

/*
 * NavModal — Premium iOS-native bottom sheet.
 * Shows rich image cards for each item — matching the screenshot reference.
 * Pure CSS transitions for silky 60fps animations. No framer-motion overhead.
 */

/* ── Per-item rich metadata ── */
const ITEM_META = {
  "/virtual-tour": { sub: "Conoce nuestras instalaciones", tag: "Experiencia", members: 120 },
  "/equipo-ministerial": { sub: "Pastores y líderes de NDFM", tag: "Liderazgo", members: 45 },
  "/directorio-talentos": { sub: "Dones y talentos de la congregación", tag: "Comunidad", members: 89 },
  "/red-fcd": { sub: "Fuente de Cielos Abiertos", tag: "Red Apostólica", members: 340 },
  "/directorio-fcd": { sub: "Campus y líderes FCD global", tag: "Directorio", members: 200 },
  "/apostoles": { sub: "Fundador de FCD", tag: "Ap. Rafael Mojica", members: 500 },
  "/ap-claribel-mojica": { sub: "Co-fundadora de FCD", tag: "Ap. Claribel Mojica", members: 500 },
  "/red-ucdh": { sub: "Una Casa de Hijos", tag: "Red Apostólica", members: 280 },
  "/ap-danny-soria": { sub: "Fundador de UCDH", tag: "Ap. Danny Soria", members: 420 },
  "/ap-damaris-soria": { sub: "Co-fundadora de UCDH", tag: "Ap. Damaris Soria", members: 420 },
  "/planes-lectura": { sub: "Lee la Biblia con propósito", tag: "Biblia", members: 156 },
  "/blog-predicaciones": { sub: "Resúmenes IA, video y audio", tag: "Predicación", members: 300 },
  "/series-predicaciones": { sub: "Series por tema y temporada", tag: "Series", members: 245 },
  "/predicadores": { sub: "Perfiles y mensajes", tag: "Predicadores", members: 18 },
  "/audio-sermones": { sub: "Apple Podcasts · Spotify", tag: "Podcast", members: 190 },
  "/galeria": { sub: "Fotos y videos de servicios", tag: "Galería", members: 400 },
  "/transmision": { sub: "En vivo cada domingo", tag: "En Vivo", members: 500 },
  "/categorias-eventos": { sub: "Escuelas, fellowship y más", tag: "Eventos", members: 260 },
  "/calendario": { sub: "Todos los eventos y actividades", tag: "Calendario", members: 350 },
  "/checkin": { sub: "Registro de asistencia QR", tag: "Check-In", members: 180 },
  "/superkids": { sub: "Ministerio para niños", tag: "SuperKids", members: 65 },
  "/youthverse": { sub: "Jóvenes NDFM - Una generación radical", tag: "Jóvenes", members: 87 },
  "/hijas-del-rey": { sub: "Mujeres de fe, propósito y autoridad", tag: "Mujeres", members: 64 },
  "/hijos-del-rey": { sub: "Formación de carácter y liderazgo", tag: "Hombres", members: 52 },
  "/matrimonios": { sub: "Herramientas bíblicas para parejas", tag: "Matrimonios", members: 38 },
  "/casas-de-vida": { sub: "Grupos pequeños en hogares", tag: "Casas de Vida", members: 95 },
  "/casa-dashboard": { sub: "Panel de control para líderes", tag: "Dashboard", members: 24 },
  "/voluntarios": { sub: "Sirve en diferentes áreas", tag: "Voluntarios", members: 110 },
  "/panel-voluntarios": { sub: "Administración de turnos", tag: "Admin", members: 15 },
  "/devocionales": { sub: "Reflexión, versículo y aplicación", tag: "Devocional", members: 280 },
  "/rutas": { sub: "Aprendizaje paso a paso", tag: "Rutas", members: 145 },
  "/retos": { sub: "Desafíos espirituales semanales", tag: "Retos", members: 120 },
  "/clases-discipulado": { sub: "Lecciones interactivas y certificados", tag: "Clases", members: 95 },
  "/biblioteca": { sub: "Videos, PDFs y recursos", tag: "Biblioteca", members: 200 },
  "/mis-descargas": { sub: "Contenido descargado", tag: "Offline", members: 0 },
  "/primeros-pasos-hub": { sub: "Todo para nuevos miembros", tag: "Bienvenida", members: 60 },
  "/onboarding": { sub: "Proceso de bienvenida", tag: "Inicio", members: 40 },
  "/nuevos-creyentes": { sub: "Tu camino con Cristo empieza aquí", tag: "Fe", members: 35 },
  "/visita": { sub: "Planea tu primera visita", tag: "Visita", members: 50 },
  "/mentoria": { sub: "Mentoría 1-a-1 con líderes", tag: "Mentoría", members: 42 },
  "/ministerio-mentores": { sub: "Mentores especializados", tag: "Mentores", members: 28 },
  "/notas": { sub: "Captura lo que Dios te habla", tag: "Notas", members: 0 },
  "/donaciones": { sub: "Diezmos, ofrendas y proyectos", tag: "Generosidad", members: 0 },
  "/sanctuary": { sub: "Sanctuary Collective — Fe que se viste", tag: "Tienda UCDH", members: 0 },
  "/tienda-fcd": { sub: "Productos con propósito", tag: "Tienda FCD", members: 0 },
  "/mis-envios": { sub: "Rastrea tus pedidos", tag: "Envíos", members: 0 },
  "/chat": { sub: "Chat comunitario en tiempo real", tag: "Chat", members: 350 },
  "/muro-de-fe": { sub: "Testimonios y palabras de aliento", tag: "Muro de Fe", members: 220 },
  "/testimonios": { sub: "El poder de Dios en nuestras vidas", tag: "Testimonios", members: 180 },
  "/suscripciones": { sub: "Gestiona tus suscripciones", tag: "Suscripciones", members: 0 },
  "/canal-oracion": { sub: "Oración en tiempo real", tag: "Oración Viva", members: 150 },
  "/oracion": { sub: "Peticiones e intercesión comunitaria", tag: "Muro de Oración", members: 210 },
  "/circulos-oracion": { sub: "Grupos de intercesores", tag: "Círculos", members: 75 },
  "/peticiones": { sub: "Envía peticiones de oración", tag: "Peticiones", members: 0 },
  "/noticias": { sub: "Anuncios y actualizaciones", tag: "Noticias", members: 400 },
  "/directorio": { sub: "Directorio de miembros", tag: "Directorio", members: 500 },
  "/encuestas": { sub: "Tu voz importa", tag: "Encuestas", members: 0 },
  "/formularios": { sub: "Inscripción y solicitudes", tag: "Formularios", members: 0 },
  "/chat-pastoral": { sub: "Comunicación confidencial", tag: "Pastoral", members: 0 },
  "/testimonios-multimedia": { sub: "Video y audio testimonios", tag: "Video", members: 90 },
  "/shared-data": { sub: "Recursos del equipo", tag: "Datos", members: 30 },
  "/tareas": { sub: "Pendientes del ministerio", tag: "Tareas", members: 0 },
  "/lumina": { sub: "IA para planificación del servicio", tag: "Lumina Command", members: 12 },
  "/service-planner": { sub: "Orden del servicio semanal", tag: "Planificador", members: 20 },
  "/av-team": { sub: "Audio, video e iluminación", tag: "A/V Team", members: 15 },
  "/production-team": { sub: "Slides, media y cámaras", tag: "Producción", members: 10 },
  "/floor-managers": { sub: "Ujeres y flujo de personas", tag: "Floor", members: 12 },
  "/biblia": { sub: "Notas, marcadores y estudio profundo", tag: "Biblia", members: 350 },
  "/sermones-fcd": { sub: "Mensajes de la Red FCD", tag: "Sermones FCD", members: 200 },
  "/sermones-ucdh": { sub: "Mensajes de la Red UCDH", tag: "Sermones UCDH", members: 250 },
  "/multi-site-fcd": { sub: "Campus FCD alrededor del mundo", tag: "Multi-Site", members: 0 },
  "/multi-site-ucdh": { sub: "Campus UCDH alrededor del mundo", tag: "Multi-Site", members: 0 },
  "/gather": { sub: "Gather in Grace — Encuentro especial", tag: "Fellowship", members: 180 },
  "/universidad": { sub: "Escuela Dimensiones", tag: "Universidad", members: 60 },
};

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const savedScrollY = useRef(0);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* Mount/unmount with animation timing */
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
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
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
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

  const handleNavigate = (href) => {
    onClose();
    setTimeout(() => {
      navigate(href);
      window.scrollTo({ top: 0 });
    }, 150);
  };

  if (!mounted) return null;

  const filteredItems = items ? items.filter(i => i.type !== "section") : [];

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
          transition: "opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />

      {/* Sheet — stop touch propagation so scrolling works */}
      <div
        className="fixed z-[101] bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-full md:w-[560px] md:rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        style={{
          maxHeight: "min(90vh, 740px)",
          height: "min(86vh, 700px)",
          borderRadius: "28px 28px 0 0",
          background: "linear-gradient(180deg, #1E1B18 0%, #141210 100%)",
          boxShadow: "0 -8px 60px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(209,171,92,0.10)",
          transform: visible ? "translateY(0) scale(1)" : "translateY(60px) scale(0.97)",
          opacity: visible ? 1 : 0,
          transition: "transform 0.38s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.28s ease-out",
        }}
      >
        {/* Header */}
        <div className="shrink-0">
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-[5px] rounded-full bg-white/10" />
          </div>

          {/* Title bar */}
          <div className="flex items-center justify-between px-5 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl overflow-hidden ring-1 ring-ndfm-gold/20 shrink-0">
                <img
                  src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                  alt="NDFM" className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="font-sans text-[11px] font-black tracking-[3px] text-white/90 uppercase leading-none">{label}</p>
                <p className="font-sans text-[9px] text-ndfm-gold/40 tracking-wider mt-1">Michigan</p>
              </div>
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

        {/* Scrollable list */}
        <div
          className="flex-1 overflow-y-auto px-4 pb-8"
          style={{
            height: "calc(100% - 80px)",
            WebkitOverflowScrolling: "touch",
            overscrollBehavior: "contain",
            touchAction: "pan-y",
            paddingBottom: "calc(32px + env(safe-area-inset-bottom))",
          }}
        >
          <div className="space-y-1.5">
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
    </>
  );
}