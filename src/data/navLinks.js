/**
 * Main navigation links — single source of truth used by Nav and NavModal.
 * Items with `leaderOnly: true` are filtered at render time via isLeaderRole().
 */
import { visibleNavigation } from '@/components/navigation/navigationVisibility';

const navLinks = [
  {
    label: "INICIO",
    href: "/home",
    items: null,
  },
  {
    label: "CRECER",
    href: "/devocionales",
    items: [
      { label: "Devocionales", href: "/devocionales" },
      { label: "Sagradas Escrituras", href: "/biblia" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Clases de Discipulado", href: "/clases-discipulado" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Retos Espirituales", href: "/retos" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Universidad: Dimensiones", href: "/universidad" },
      { label: "Notas Espirituales", href: "/notas" },
    ],
  },
  {
    label: "CONECTAR",
    href: "/comunidad",
    items: [
      { type: "section", label: "Comunidad" },
      { label: "Noticias", href: "/noticias" },
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Testimonios", href: "/testimonios" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Directorio", href: "/directorio" },
      { label: "Miembros", href: "/miembros" },
      { type: "section", label: "Oración" },
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Círculos de Oración", href: "/circulos-oracion" },
      { type: "section", label: "Ministerios" },
      { label: "Hub de Ministerios", href: "/ministerios-hub" },
      { label: "Voluntarios", href: "/voluntarios" },
      { label: "Casas de Vida", href: "/casas-de-vida" },
      { type: "section", label: "Sembrar" },
      { label: "Sembrar", href: "/donaciones" },
      { label: "Awaken Collective Store", href: "/sanctuary" },
    ],
  },
  {
    label: "VIVIR",
    href: "/calendario",
    items: [
      { type: "section", label: "Eventos" },
      { label: "Calendario", href: "/calendario" },
      { label: "Categorías de Eventos", href: "/categorias-eventos" },
      { label: "✦ Gather in Grace", href: "/gather" },
      { type: "section", label: "Mensajes" },
      { label: "Blog de Predicaciones", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Audio & Podcasts", href: "/audio-sermones" },
      { label: "Predicadores", href: "/predicadores" },
      {
        type: "pill", label: "Red Ap. FCD", href: "/red-fcd",
        image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
        sub: [
          { label: "Hub Red FCD", href: "/red-fcd" },
          { label: "Directorio FCD", href: "/directorio-fcd" },
          { label: "Mensajes FCD", href: "/sermones-fcd" },
          { label: "Tienda FCD", href: "/tienda-fcd" },
          { label: "Multi-Site FCD", href: "/multi-site-fcd" },
        ],
      },
      {
        type: "pill", label: "Red Apostólica Despertar", href: "/red-ucdh",
        image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f08d4ee24_AwakenApNetworkT-2.PNG",
        sub: [
          { label: "Hub Awaken", href: "/red-ucdh" },
          { label: "Mensajes Awaken", href: "/sermones-ucdh" },
          { label: "Campus Awaken", href: "/multi-site-ucdh" },
        ],
      },
      { type: "section", label: "Media" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },
  {
    label: "YO",
    href: "/perfil",
    items: [
      { label: "Mi Perfil", href: "/perfil" },
      { label: "Mis Envíos", href: "/mis-envios" },
      { label: "Notificaciones", href: "/notificaciones" },
      { label: "Encuestas", href: "/encuestas" },
      { label: "Formularios", href: "/formularios" },
      { label: "Novedades", href: "/changelog" },
    ],
  },
  {
    label: "LÍDERES",
    href: "/leaders-dashboard",
    leaderOnly: true,
    items: [
      { label: "Dashboard", href: "/leaders-dashboard", leaderOnly: true },
      { label: "✦ Lumina Command", href: "/lumina", leaderOnly: true },
      { label: "Hub de Líderes", href: "/leaders-hub", leaderOnly: true },
      { label: "Tareas", href: "/tareas", leaderOnly: true },
      { label: "Personas CRM", href: "/people-crm", leaderOnly: true },
      { label: "Chat Pastoral", href: "/chat-pastoral", leaderOnly: true },
      { type: "section", label: "Celebración", leaderOnly: true },
      { label: "Planificador", href: "/service-planner", leaderOnly: true },
      { label: "A/V Team", href: "/av-team", leaderOnly: true },
      { label: "Producción", href: "/production-team", leaderOnly: true },
      { label: "Floor Managers", href: "/floor-managers", leaderOnly: true },
      { type: "section", label: "Administración", leaderOnly: true },
      { label: "Admin Centro", href: "/admin/centro", leaderOnly: true },
      { label: "Reportes", href: "/admin/reportes", leaderOnly: true },
      { label: "Panel Voluntarios", href: "/panel-voluntarios", leaderOnly: true },
      { label: "Guardería", href: "/guarderia", leaderOnly: true },
      { label: "Multi-Campus", href: "/campus", leaderOnly: true },
    ],
  },
];

export default visibleNavigation(navLinks);