import { useNavigate } from "react-router-dom";
import { ChevronLeft, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

/*
 * NavModalSubSheet — rich detail card for a single item inside NavModal.
 * Shows hero image, description, and CTA button.
 */

/* Per-item metadata: description + image fallback */
const ITEM_META = {
  "/virtual-tour": { desc: "Conoce nuestras instalaciones desde la comodidad de tu hogar con un recorrido interactivo.", image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=600&q=60" },
  "/equipo-ministerial": { desc: "Conoce a los líderes y pastores que sirven en nuestra casa apostólica.", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=600&q=60" },
  "/directorio-talentos": { desc: "Descubre los dones y talentos de nuestra congregación y conecta con otros.", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=60" },
  "/red-fcd": { desc: "Centro de la Red Apostólica Fuente de Cielos Abiertos. Ministerios, campus y liderazgo.", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png" },
  "/directorio-fcd": { desc: "Directorio completo de campus y líderes de la Red FCD alrededor del mundo.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/apostoles": { desc: "Apóstol Rafael Mojica — fundador de FCD. Conoce su visión y mensajes.", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/ap-claribel-mojica": { desc: "Apóstol Claribel Mojica — co-fundadora de FCD. Palabra profética y liderazgo.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/red-ucdh": { desc: "Hub de la Red Apostólica Una Casa de Hijos. Campus, líderes y visión.", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png" },
  "/ap-danny-soria": { desc: "Apóstol Danny Soria — fundador de UCDH. Su historia, visión y mensajes.", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/ap-damaris-soria": { desc: "Apóstol Damaris Soria — co-fundadora de UCDH. Palabra y liderazgo.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/planes-lectura": { desc: "Planes de lectura bíblica guiada. Lee con propósito y crece en la Palabra.", image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=600&q=60" },
  "/blog-predicaciones": { desc: "Todos los mensajes recientes con resúmenes IA, video y audio integrados.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/series-predicaciones": { desc: "Explora nuestras series de predicación organizadas por tema y temporada.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/predicadores": { desc: "Perfiles de nuestros predicadores con sus mensajes y series destacadas.", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=600&q=60" },
  "/audio-sermones": { desc: "Escucha predicaciones en formato podcast. Disponible en Apple y Spotify.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/galeria": { desc: "Momentos capturados en fotos y videos de nuestros servicios y eventos.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/transmision": { desc: "Únete a nuestra transmisión en vivo cada domingo desde cualquier parte del mundo.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/categorias-eventos": { desc: "Todas las categorías de eventos: escuelas, fellowship, eventos especiales y más.", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60" },
  "/calendario": { desc: "Calendario completo con todos nuestros eventos, escuelas y actividades.", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60" },
  "/checkin": { desc: "Escanea el código QR para registrar tu asistencia rápidamente.", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60" },
  "/superkids": { desc: "Ministerio para niños. Enseñanza bíblica divertida y segura para los más pequeños.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/youthverse": { desc: "Ministerio de jóvenes. Comunidad, enseñanza y actividades para la nueva generación.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/hijas-del-rey": { desc: "Ministerio de mujeres. Crecimiento, comunidad y empoderamiento espiritual.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/hijos-del-rey": { desc: "Ministerio de hombres. Formación de carácter, liderazgo y hermandad.", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=600&q=60" },
  "/matrimonios": { desc: "Ministerio de matrimonios. Fortalece tu relación con herramientas bíblicas.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/casas-de-vida": { desc: "Grupos pequeños en hogares. Comunidad íntima, estudio bíblico y oración.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/casa-dashboard": { desc: "Panel de control para líderes de Casas de Vida con métricas y reportes.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/voluntarios": { desc: "Únete como voluntario y sirve en diferentes áreas del ministerio.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/panel-voluntarios": { desc: "Panel de administración de voluntarios, turnos y asignaciones.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/devocionales": { desc: "Devocionales diarios con reflexión, versículo y aplicación práctica.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/rutas": { desc: "Rutas de aprendizaje estructuradas para crecer paso a paso en tu fe.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/retos": { desc: "Retos espirituales semanales para poner en práctica tu fe cada día.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/clases-discipulado": { desc: "Clases completas de discipulado con lecciones, material y evaluaciones.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/biblioteca": { desc: "Biblioteca multimedia con recursos descargables, videos y documentos.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/mis-descargas": { desc: "Accede a todo el contenido que has descargado para uso offline.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/primeros-pasos-hub": { desc: "Todo lo que necesitas saber como nuevo miembro de Nación de Fe.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/onboarding": { desc: "Proceso de bienvenida para nuevos miembros con información esencial.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/nuevos-creyentes": { desc: "Recursos y guía para los que acaban de tomar la decisión de seguir a Cristo.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/visita": { desc: "Planea tu primera visita a Nación de Fe. Todo lo que necesitas saber.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/mentoria": { desc: "Programa de mentoría uno a uno con líderes experimentados.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/ministerio-mentores": { desc: "Conecta con mentores especializados para crecimiento personal y espiritual.", image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/notas": { desc: "Tu espacio personal para capturar lo que Dios te habla durante los servicios.", image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&q=60" },
  "/donaciones": { desc: "Diezmos, ofrendas y donaciones. Tu generosidad transforma vidas.", image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/sanctuary": { desc: "Tienda oficial UCDH — Sanctuary Collective. Fe que se viste.", image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/tienda-fcd": { desc: "Tienda oficial de la Red FCD. Productos con propósito.", image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/mis-envios": { desc: "Rastrea tus pedidos y revisa el estado de tus envíos.", image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/chat": { desc: "Chat comunitario en tiempo real con otros miembros de la iglesia.", image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/muro-de-fe": { desc: "Comparte testimonios, alabanzas y palabras de aliento con la comunidad.", image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/testimonios": { desc: "Lee y comparte testimonios del poder de Dios en nuestras vidas.", image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/suscripciones": { desc: "Gestiona tus suscripciones a contenido y notificaciones.", image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/canal-oracion": { desc: "Canal de oración en vivo. Intercede y recibe oración en tiempo real.", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/oracion": { desc: "Muro de oración comunitario. Comparte peticiones y ora por otros.", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/circulos-oracion": { desc: "Únete a círculos de oración con grupos pequeños de intercesores.", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/peticiones": { desc: "Envía tus peticiones de oración de forma privada o pública.", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/noticias": { desc: "Últimas noticias y anuncios de Nación de Fe.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/directorio": { desc: "Directorio de miembros de la congregación.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/encuestas": { desc: "Participa en encuestas y comparte tu opinión con el liderazgo.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/formularios": { desc: "Formularios de inscripción, registro y solicitudes.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/chat-pastoral": { desc: "Comunicación directa y confidencial con el equipo pastoral.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/testimonios-multimedia": { desc: "Testimonios en video y audio del poder de Dios.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/shared-data": { desc: "Datos y recursos compartidos del equipo de liderazgo.", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=60" },
  "/tareas": { desc: "Gestiona tus tareas asignadas y pendientes del ministerio.", image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=600&q=60" },
  "/lumina": { desc: "Centro de comando Lumina — IA para planificación del servicio semanal.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/service-planner": { desc: "Planifica el orden del servicio, canciones, predicación y equipo.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/av-team": { desc: "Panel del equipo de audio y video para coordinación del servicio.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/production-team": { desc: "Herramientas y coordinación para el equipo de producción.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/floor-managers": { desc: "Coordinación de ujires y manejo de asistentes durante el servicio.", image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/biblia": { desc: "Biblia interactiva con notas, marcadores, búsqueda y herramientas de estudio.", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
};

/* CTA text per route */
function getCtaLabel(href) {
  if (!href) return "Abrir";
  if (href.includes("donaciones") || href.includes("sanctuary") || href.includes("tienda")) return "Dar ahora →";
  if (href.includes("transmision")) return "Ver en vivo →";
  if (href.includes("checkin")) return "Escanear QR →";
  if (href.includes("chat")) return "Abrir chat →";
  if (href.includes("biblia")) return "Leer ahora →";
  if (href.includes("devocional") || href.includes("planes")) return "Leer hoy →";
  if (href.includes("oracion") || href.includes("peticion") || href.includes("canal-oracion")) return "Orar ahora →";
  if (href.includes("calendario") || href.includes("evento") || href.includes("gather")) return "Ver eventos →";
  if (href.includes("sermon") || href.includes("predicacion") || href.includes("audio")) return "Escuchar →";
  if (href.includes("voluntar")) return "Servir →";
  if (href.includes("mentori")) return "Comenzar →";
  return "Explorar →";
}

export default function NavModalSubSheet({ item, onBack, onClose }) {
  const navigate = useNavigate();
  const baseHref = (item.href || "").split("?")[0];
  const meta = ITEM_META[baseHref] || {};
  const heroImg = item.image || meta.image;
  const desc = meta.desc || "Explora este recurso de Nación de Fe.";

  const handleGo = () => {
    onClose();
    setTimeout(() => {
      navigate(item.href);
      window.scrollTo({ top: 0 });
    }, 100);
  };

  return (
    <motion.div
      key="sub-sheet"
      initial={{ x: "100%", opacity: 0.5 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0.5 }}
      transition={{ type: "spring", damping: 30, stiffness: 340, mass: 0.6 }}
      className="absolute inset-0 flex flex-col"
      style={{ background: "linear-gradient(180deg, #1C1A17 0%, #131210 100%)" }}
    >
      {/* Back header */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-2 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-ndfm-gold font-sans text-[13px] font-semibold active:scale-95 transition-transform"
          style={{ minHeight: 44, WebkitTapHighlightColor: "transparent" }}
        >
          <ChevronLeft size={18} className="text-ndfm-gold" />
          Atrás
        </button>
      </div>

      {/* Scrollable content */}
      <div
        className="flex-1 overflow-y-auto px-4 pb-6"
        style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain", paddingBottom: "calc(24px + env(safe-area-inset-bottom))" }}
      >
        {/* Hero */}
        {heroImg && (
          <div className="relative rounded-2xl overflow-hidden mb-5">
            <img src={heroImg} alt="" className="w-full h-[180px] object-cover" style={{ filter: "brightness(0.3) saturate(0.7)" }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #131210 5%, rgba(19,18,16,0.5) 50%, transparent 100%)" }} />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <p className="font-serif font-black text-white text-[22px] leading-tight drop-shadow-lg">
                {item.label}
              </p>
            </div>
          </div>
        )}

        {!heroImg && (
          <div className="mb-4 pt-2">
            <p className="font-serif font-black text-white text-[22px] leading-tight">{item.label}</p>
          </div>
        )}

        {/* Description */}
        <p className="font-sans text-[14px] text-white/60 leading-relaxed mb-6">
          {desc}
        </p>

        {/* CTA */}
        <button
          onClick={handleGo}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 font-sans font-bold text-[15px] active:scale-[0.97] transition-transform"
          style={{
            background: "linear-gradient(135deg, #D1AB5C 0%, #A6801C 100%)",
            color: "#0F0D0B",
            boxShadow: "0 4px 24px rgba(209,171,92,0.25)",
            minHeight: 52,
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {getCtaLabel(item.href)}
          <ArrowRight size={16} />
        </button>

        {/* Secondary link */}
        <button
          onClick={handleGo}
          className="w-full text-center mt-3 font-sans text-[12px] text-white/30 hover:text-ndfm-gold transition-colors py-2"
        >
          Ir directamente a la página
        </button>
      </div>
    </motion.div>
  );
}