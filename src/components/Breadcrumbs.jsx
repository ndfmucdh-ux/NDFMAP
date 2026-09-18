import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { isCalmRoute } from '@/components/remodel/spaceRoutes';
import { useLanguage } from '@/context/LanguageContext';
import { localizeLabel } from '@/i18n/translations';

const ROUTE_LABELS = {
  "/": "Entrada",
  "/home": "Inicio",
  "/devocionales": "Crecer",
  "/biblia": "Biblia",
  "/planes-lectura": "Planes de Lectura",
  "/clases-discipulado": "Discipulado",
  "/rutas": "Rutas",
  "/retos": "Retos",
  "/mentoria": "Mentoría",
  "/universidad": "Universidad",
  "/notas": "Notas",
  "/comunidad": "Conectar",
  "/noticias": "Noticias",
  "/chat": "Chat",
  "/testimonios": "Testimonios",
  "/muro-de-fe": "Muro de Fe",
  "/directorio": "Directorio",
  "/miembros": "Miembros",
  "/oracion": "Oración",
  "/circulos-oracion": "Círculos",
  "/canal-oracion": "Canal de Oración",
  "/peticiones": "Peticiones",
  "/ministerios-hub": "Ministerios",
  "/voluntarios": "Voluntarios",
  "/casas-de-vida": "Casas de Vida",
  "/casa-dashboard": "Casa Dashboard",
  "/donaciones": "Sembrar",
  "/sanctuary": "Tienda",
  "/tienda-fcd": "Tienda FCD",
  "/calendario": "Vivir",
  "/categorias-eventos": "Categorías",
  "/gather": "Gather in Grace",
  "/registro-eventos": "Registro",
  "/checkin": "Check-In",
  "/checkin-event": "Check-In Evento",
  "/mensajes-hub": "Media",
  "/blog-predicaciones": "Predicaciones",
  "/series-predicaciones": "Series",
  "/audio-sermones": "Audio",
  "/predicadores": "Predicadores",
  "/sermon": "Sermón",
  "/galeria": "Galería",
  "/transmision": "En Vivo",
  "/perfil": "Yo",
  "/mis-envios": "Mis Envíos",
  "/notificaciones": "Notificaciones",
  "/encuestas": "Encuestas",
  "/formularios": "Formularios",
  "/changelog": "Novedades",
  "/suscripciones": "Suscripciones",
  "/red-ucdh": "Awaken apostolic Network",
  "/red-fcd": "Red FCD",
  "/apostoles": "Apóstoles",
  "/ap-danny-soria": "Ap. Danny Soria",
  "/ap-damaris-soria": "Ap. Damaris Soria",
  "/ap-claribel-mojica": "Ap. Claribel Mojica",
  "/directorio-fcd": "Directorio FCD",
  "/sermones-ucdh": "Mensajes Awaken",
  "/sermones-fcd": "Sermones FCD",
  "/multi-site-ucdh": "Campus Awaken",
  "/multi-site-fcd": "Multi-Site FCD",
  "/primeros-pasos-hub": "Primeros Pasos",
  "/onboarding": "Bienvenida",
  "/nuevos-creyentes": "Nuevos Creyentes",
  "/visita": "Planea Tu Visita",
  "/virtual-tour": "Tour Virtual",
  "/ministerio-mentores": "Mentores",
  "/biblioteca": "Biblioteca",
  "/mis-descargas": "Mis Descargas",
  "/descargas": "Descargas",
  "/superkids": "SuperKids",
  "/youthverse": "YouthVerse",
  "/hijas-del-rey": "Hijas del Rey",
  "/hijos-del-rey": "Hijos del Rey",
  "/matrimonios": "Matrimonios",
  "/leaders-dashboard": "Líderes",
  "/leaders-hub": "Hub Líderes",
  "/lumina": "Lumina",
  "/tareas": "Tareas",
  "/people-crm": "Personas",
  "/chat-pastoral": "Chat Pastoral",
  "/service-planner": "Planificador",
  "/av-team": "A/V Team",
  "/production-team": "Producción",
  "/floor-managers": "Floor Managers",
  "/admin/centro": "Admin",
  "/admin/reportes": "Reportes",
  "/admin/analisis": "Análisis",
  "/admin/pastoral": "Pastoral",
  "/admin/crecimiento": "Crecimiento",
  "/admin/tienda": "Tienda Admin",
  "/admin/planificador": "Planificador",
  "/admin/campus-reportes": "Campus Reportes",
  "/panel-voluntarios": "Panel Voluntarios",
  "/guarderia": "Guardería",
  "/campus": "Multi-Campus",
  "/asistente-ia": "Asistente IA",
  "/asistencia": "Asistencia",
  "/asistencia-dashboard": "Dashboard Asistencia",
  "/shared-data": "Datos Compartidos",
  "/equipo-ministerial": "Equipo",
  "/directorio-talentos": "Talentos",
  "/sermon-assistant": "Asistente Sermón",
  "/testimonios-multimedia": "Testimonios Video",
  "/thank-you": "Gracias",
};

const PARENT_MAP = {
  "/biblia": "/devocionales",
  "/planes-lectura": "/devocionales",
  "/clases-discipulado": "/devocionales",
  "/rutas": "/devocionales",
  "/retos": "/devocionales",
  "/mentoria": "/devocionales",
  "/universidad": "/devocionales",
  "/notas": "/devocionales",
  "/biblioteca": "/devocionales",
  "/mis-descargas": "/devocionales",
  "/noticias": "/comunidad",
  "/chat": "/comunidad",
  "/testimonios": "/comunidad",
  "/muro-de-fe": "/comunidad",
  "/directorio": "/comunidad",
  "/miembros": "/comunidad",
  "/oracion": "/comunidad",
  "/circulos-oracion": "/comunidad",
  "/canal-oracion": "/comunidad",
  "/peticiones": "/comunidad",
  "/ministerios-hub": "/comunidad",
  "/voluntarios": "/comunidad",
  "/casas-de-vida": "/comunidad",
  "/casa-dashboard": "/comunidad",
  "/donaciones": "/comunidad",
  "/sanctuary": "/comunidad",
  "/tienda-fcd": "/red-fcd",
  "/superkids": "/comunidad",
  "/youthverse": "/comunidad",
  "/hijas-del-rey": "/comunidad",
  "/hijos-del-rey": "/comunidad",
  "/matrimonios": "/comunidad",
  "/categorias-eventos": "/calendario",
  "/gather": "/calendario",
  "/registro-eventos": "/calendario",
  "/checkin": "/calendario",
  "/checkin-event": "/calendario",
  "/blog-predicaciones": "/mensajes-hub",
  "/series-predicaciones": "/mensajes-hub",
  "/audio-sermones": "/mensajes-hub",
  "/predicadores": "/mensajes-hub",
  "/sermon": "/mensajes-hub",
  "/galeria": "/mensajes-hub",
  "/transmision": "/mensajes-hub",
  "/sermon-assistant": "/mensajes-hub",
  "/testimonios-multimedia": "/mensajes-hub",
  "/mis-envios": "/perfil",
  "/notificaciones": "/perfil",
  "/encuestas": "/perfil",
  "/formularios": "/perfil",
  "/changelog": "/perfil",
  "/suscripciones": "/perfil",
  "/red-ucdh": "/",
  "/red-fcd": "/",
  "/apostoles": "/red-fcd",
  "/ap-danny-soria": "/red-ucdh",
  "/ap-damaris-soria": "/red-ucdh",
  "/ap-claribel-mojica": "/red-fcd",
  "/directorio-fcd": "/red-fcd",
  "/sermones-ucdh": "/red-ucdh",
  "/sermones-fcd": "/red-fcd",
  "/multi-site-ucdh": "/red-ucdh",
  "/multi-site-fcd": "/red-fcd",
  "/primeros-pasos-hub": "/",
  "/onboarding": "/primeros-pasos-hub",
  "/nuevos-creyentes": "/primeros-pasos-hub",
  "/visita": "/primeros-pasos-hub",
  "/virtual-tour": "/primeros-pasos-hub",
  "/ministerio-mentores": "/mentoria",
  "/leaders-hub": "/leaders-dashboard",
  "/lumina": "/leaders-dashboard",
  "/tareas": "/leaders-dashboard",
  "/people-crm": "/leaders-dashboard",
  "/chat-pastoral": "/leaders-dashboard",
  "/service-planner": "/leaders-dashboard",
  "/av-team": "/leaders-dashboard",
  "/production-team": "/leaders-dashboard",
  "/floor-managers": "/leaders-dashboard",
  "/admin/centro": "/leaders-dashboard",
  "/admin/reportes": "/leaders-dashboard",
  "/admin/analisis": "/leaders-dashboard",
  "/admin/pastoral": "/leaders-dashboard",
  "/admin/crecimiento": "/leaders-dashboard",
  "/admin/tienda": "/leaders-dashboard",
  "/admin/planificador": "/leaders-dashboard",
  "/admin/campus-reportes": "/leaders-dashboard",
  "/panel-voluntarios": "/leaders-dashboard",
  "/guarderia": "/leaders-dashboard",
  "/campus": "/leaders-dashboard",
  "/asistente-ia": "/leaders-dashboard",
  "/asistencia": "/leaders-dashboard",
  "/asistencia-dashboard": "/leaders-dashboard",
  "/shared-data": "/leaders-dashboard",
  "/equipo-ministerial": "/leaders-dashboard",
  "/directorio-talentos": "/leaders-dashboard",
};

function buildCrumbs(pathname) {
  const crumbs = [{ path: "/", label: "Inicio" }];
  if (pathname === "/") return crumbs;

  const parent = PARENT_MAP[pathname];
  if (parent && parent !== "/") {
    crumbs.push({ path: parent, label: ROUTE_LABELS[parent] || parent });
  }
  crumbs.push({ path: pathname, label: ROUTE_LABELS[pathname] || pathname.replace("/", "") });
  return crumbs;
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const { t, lang } = useLanguage();
  if (isCalmRoute(pathname)) return null;
  const crumbs = buildCrumbs(pathname).map(crumb => ({ ...crumb, label: localizeLabel(crumb.label, lang) }));
  if (crumbs.length <= 1) return null;

  return (
    <nav aria-label={t('a11y.breadcrumb')} className="hidden lg:flex items-center gap-1.5 px-6 lg:px-20 py-2 max-w-[1200px] mx-auto">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <span key={crumb.path} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={10} className="text-white/20" />}
            {i === 0 ? (
              <Link to="/home" aria-label={t('a11y.home')} className="text-white/30 hover:text-ndfm-gold transition-colors">
                <Home size={12} aria-hidden="true" />
              </Link>
            ) : isLast ? (
              <span className="font-sans text-[11px] font-semibold text-ndfm-gold/70">{crumb.label}</span>
            ) : (
              <Link to={crumb.path} className="font-sans text-[11px] font-medium text-white/35 hover:text-ndfm-gold transition-colors">
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}