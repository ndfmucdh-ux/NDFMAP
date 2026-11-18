import { Home, Sprout, Users, HandHeart, CalendarDays, PlayCircle, LayoutGrid } from 'lucide-react';

/** The 7 main sections. Each hub keeps its existing route; `routes` decides which tab is active. */
export const MAIN_SECTIONS = [
  { key: 'home', path: '/home', icon: Home, routes: ['/home'] },
  { key: 'grow', path: '/crecer', icon: Sprout, routes: ['/crecer', '/biblia', '/devocionales', '/planes-lectura', '/clases-discipulado', '/rutas', '/retos', '/mentoria', '/ministerio-mentores', '/asistente-ia', '/universidad', '/primeros-pasos', '/primeros-pasos-hub', '/nuevos-creyentes', '/onboarding'] },
  { key: 'connect', path: '/comunidad', icon: Users, routes: ['/comunidad', '/conectar', '/chat', '/directorio', '/directorio-talentos', '/miembros', '/testimonios', '/muro-de-fe', '/noticias', '/encuestas', '/formularios', '/casas-de-vida', '/voluntarios'] },
  { key: 'pray', path: '/oracion', icon: HandHeart, routes: ['/oracion', '/orar', '/peticiones', '/circulos-oracion', '/canal-oracion'] },
  { key: 'events', path: '/calendario', icon: CalendarDays, routes: ['/calendario', '/eventos', '/categorias-eventos', '/registro-eventos', '/checkin', '/checkin-event', '/asistencia', '/campus', '/visita', '/virtual-tour', '/gather'] },
  { key: 'messages', path: '/mensajes', icon: PlayCircle, routes: ['/mensajes', '/mensajes-hub', '/blog-predicaciones', '/series-predicaciones', '/predicadores', '/sermon', '/transmision', '/clips', '/videos', '/audio-sermones', '/galeria', '/biblioteca', '/sermones-ucdh'] },
  { key: 'more', path: '/mas', icon: LayoutGrid, routes: ['/mas', '/perfil', '/notas', '/descargas', '/mis-descargas', '/suscripciones', '/notificaciones', '/mis-envios', '/changelog', '/ministerios-hub', '/donaciones', '/sanctuary', '/admin', '/leaders-dashboard', '/leaders-hub', '/lumina', '/tareas', '/people-crm', '/chat-pastoral', '/equipo-ministerial', '/panel-voluntarios', '/guarderia', '/service-planner', '/av-team', '/production-team', '/floor-managers', '/nacion-kids', '/next-gen', '/next-level', '/generacion-de-fe', '/k-mens', '/k-womens', '/matrimonios', '/red-ucdh', '/apostoles', '/ap-danny-soria', '/ap-damaris-soria'] },
];

/** The phone tab bar shows five tabs; Orar and Mensajes live under "Más" there. */
export const MOBILE_SECTIONS = MAIN_SECTIONS.filter(s => ['home', 'grow', 'connect', 'events', 'more'].includes(s.key));

/** Index of the section that owns this path, or -1. */
export function activeSectionIndex(pathname) {
  return MAIN_SECTIONS.findIndex(s => s.routes.some(r => pathname === r || pathname.startsWith(r + '/')));
}