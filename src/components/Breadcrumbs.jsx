import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

const ROUTE_LABELS = {
  "/": "Inicio",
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
  "/oracion": "Oración",
  "/circulos-oracion": "Círculos",
  "/ministerios-hub": "Ministerios",
  "/voluntarios": "Voluntarios",
  "/casas-de-vida": "Casas de Vida",
  "/donaciones": "Sembrar",
  "/sanctuary": "Tienda",
  "/calendario": "Vivir",
  "/categorias-eventos": "Categorías",
  "/gather": "Gather in Grace",
  "/blog-predicaciones": "Predicaciones",
  "/series-predicaciones": "Series",
  "/audio-sermones": "Audio",
  "/predicadores": "Predicadores",
  "/galeria": "Galería",
  "/transmision": "En Vivo",
  "/perfil": "Yo",
  "/mis-envios": "Mis Envíos",
  "/notificaciones": "Notificaciones",
  "/encuestas": "Encuestas",
  "/formularios": "Formularios",
  "/changelog": "Novedades",
  "/leaders-dashboard": "Líderes",
  "/leaders-hub": "Hub Líderes",
  "/tareas": "Tareas",
  "/people-crm": "Personas",
  "/chat-pastoral": "Chat Pastoral",
  "/service-planner": "Planificador",
  "/av-team": "A/V Team",
  "/production-team": "Producción",
  "/floor-managers": "Floor Managers",
  "/admin/centro": "Admin",
  "/admin/reportes": "Reportes",
  "/panel-voluntarios": "Panel Voluntarios",
  "/guarderia": "Guardería",
  "/campus": "Multi-Campus",
  "/superkids": "SuperKids",
  "/youthverse": "YouthVerse",
  "/hijas-del-rey": "Hijas del Rey",
  "/hijos-del-rey": "Hijos del Rey",
  "/matrimonios": "Matrimonios",
  "/red-ucdh": "Red UCDH",
  "/red-fcd": "Red FCD",
  "/apostoles": "Apóstoles",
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
  "/noticias": "/comunidad",
  "/chat": "/comunidad",
  "/testimonios": "/comunidad",
  "/muro-de-fe": "/comunidad",
  "/directorio": "/comunidad",
  "/oracion": "/comunidad",
  "/circulos-oracion": "/comunidad",
  "/ministerios-hub": "/comunidad",
  "/voluntarios": "/comunidad",
  "/casas-de-vida": "/comunidad",
  "/donaciones": "/comunidad",
  "/sanctuary": "/comunidad",
  "/categorias-eventos": "/calendario",
  "/gather": "/calendario",
  "/blog-predicaciones": "/calendario",
  "/series-predicaciones": "/calendario",
  "/audio-sermones": "/calendario",
  "/predicadores": "/calendario",
  "/galeria": "/calendario",
  "/transmision": "/calendario",
  "/mis-envios": "/perfil",
  "/notificaciones": "/perfil",
  "/encuestas": "/perfil",
  "/formularios": "/perfil",
  "/changelog": "/perfil",
  "/leaders-hub": "/leaders-dashboard",
  "/tareas": "/leaders-dashboard",
  "/people-crm": "/leaders-dashboard",
  "/chat-pastoral": "/leaders-dashboard",
  "/service-planner": "/leaders-dashboard",
  "/av-team": "/leaders-dashboard",
  "/production-team": "/leaders-dashboard",
  "/floor-managers": "/leaders-dashboard",
  "/admin/centro": "/leaders-dashboard",
  "/admin/reportes": "/leaders-dashboard",
  "/panel-voluntarios": "/leaders-dashboard",
  "/guarderia": "/leaders-dashboard",
  "/campus": "/leaders-dashboard",
  "/superkids": "/comunidad",
  "/youthverse": "/comunidad",
  "/hijas-del-rey": "/comunidad",
  "/hijos-del-rey": "/comunidad",
  "/matrimonios": "/comunidad",
  "/red-ucdh": "/calendario",
  "/red-fcd": "/calendario",
  "/apostoles": "/calendario",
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
  if (pathname === "/") return null;
  const crumbs = buildCrumbs(pathname);
  if (crumbs.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="hidden lg:flex items-center gap-1.5 px-6 lg:px-20 py-2 max-w-[1200px] mx-auto">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <span key={crumb.path} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={10} className="text-white/20" />}
            {i === 0 ? (
              <Link to="/" className="text-white/30 hover:text-ndfm-gold transition-colors">
                <Home size={12} />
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