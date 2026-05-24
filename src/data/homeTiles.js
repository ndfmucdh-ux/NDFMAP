/**
 * Home navigation tile definitions — single source of truth.
 * Tiles with `leaderOnly: true` are filtered at render time.
 */
const HOME_TILES = [
  // ── Redes Apostólicas ──
  {
    label: "Red Apostólica UCDH", href: "/red-ucdh",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png",
    imgPos: "center 15%",
    imgBrightness: 0.65,
    items: [
      { label: "Directorio UCDH", href: "/red-ucdh" },
      { label: "Ap. Danny Soria", href: "/ap-danny-soria", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e0c915473_IMG_1359.JPG" },
      { label: "Ap. Damaris Soria", href: "/ap-damaris-soria", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8c9e47d61_IMG_5126.jpg" },
      { label: "Sermones UCDH", href: "/sermones-ucdh" },
      { label: "Multi-Site UCDH", href: "/multi-site-ucdh" },
      { type: "divider" },
      { label: "🔒 Hub de Líderes", href: "/leaders-hub", leaderOnly: true },
      { label: "🔒 Dashboard Líderes", href: "/leaders-dashboard", leaderOnly: true },
      { label: "🔒 Lumina Command", href: "/lumina", leaderOnly: true },
      { label: "🔒 Admin Centro", href: "/admin/centro", leaderOnly: true },
      { label: "🔒 Reportes", href: "/admin/reportes", leaderOnly: true },
      { label: "🔒 Análisis", href: "/admin/analisis", leaderOnly: true },
      { label: "🔒 Pastoral", href: "/admin/pastoral", leaderOnly: true },
      { label: "🔒 Personas CRM", href: "/people-crm", leaderOnly: true },
      { label: "🔒 Tareas", href: "/tareas", leaderOnly: true },
      { label: "🔒 Chat Pastoral", href: "/chat-pastoral", leaderOnly: true },
      { label: "🔒 Guardería", href: "/guarderia", leaderOnly: true },
      { label: "🔒 Multi-Campus", href: "/campus", leaderOnly: true },
    ],
  },
  {
    label: "Red Apostólica FCD", href: "/red-fcd",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    imgPos: "center 15%",
    imgBrightness: 0.65,
    items: [
      { label: "Hub Ap. FCD", href: "/red-fcd" },
      { label: "Directorio FCD", href: "/directorio-fcd" },
      { label: "Ap. Rafael Mojica", href: "/apostoles", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg" },
      { label: "Ap. Claribel Mojica", href: "/ap-claribel-mojica", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg" },
    ],
  },

  // ── Próximos Pasos ──
  {
    label: "Próximos Pasos", href: "/primeros-pasos-hub",
    image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&q=60",
    imgPos: "center 40%",
    items: [
      { label: "Primeros Pasos Hub", href: "/primeros-pasos-hub" },
      { label: "Onboarding", href: "/onboarding" },
      { label: "Nuevos Creyentes", href: "/nuevos-creyentes" },
      { label: "Planea Tu Visita", href: "/visita" },
      { label: "Virtual Tour", href: "/virtual-tour" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Mentoría Personal", href: "/ministerio-mentores" },
    ],
  },

  // ── Crecer ──
  {
    label: "Crecer", href: "/devocionales",
    image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800&q=60",
    imgPos: "center 50%",
    items: [
      { label: "Biblia Interactiva", href: "/biblia" },
      { label: "Devocionales", href: "/devocionales" },
      { label: "Planes de Lectura", href: "/planes-lectura" },
      { label: "Clases de Discipulado", href: "/clases-discipulado" },
      { label: "Rutas de Aprendizaje", href: "/rutas" },
      { label: "Retos Espirituales", href: "/retos" },
      { label: "Mentoría", href: "/mentoria" },
      { label: "Notas Espirituales", href: "/notas" },
      { label: "Universidad: Dimensiones", href: "/universidad" },
    ],
  },

  // ── Conectar ──
  {
    label: "Conectar", href: "/comunidad",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=60",
    imgPos: "center 35%",
    items: [
      { label: "Calendario", href: "/calendario" },
      { label: "Categorías de Eventos", href: "/categorias-eventos" },
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Canal de Oración", href: "/canal-oracion" },
      { label: "Noticias", href: "/noticias" },
      { label: "Directorio", href: "/directorio" },
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Testimonios", href: "/testimonios" },
      { label: "Hub de Ministerios", href: "/ministerios-hub" },
      { label: "Voluntarios", href: "/voluntarios" },
      { label: "Sembrar", href: "/donaciones" },
    ],
  },

  // ── Sembrar (Dar) ──
  {
    label: "Sembrar", href: "/donaciones",
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&q=60",
    imgPos: "center 50%",
    items: [
      { label: "Dar / Donaciones", href: "/donaciones" },
      { label: "Tienda Sanctuary", href: "/sanctuary" },
      { label: "Tienda FCD", href: "/tienda-fcd" },
      { label: "Mis Envíos", href: "/mis-envios" },
    ],
  },

  // ── Comunidad ──
  {
    label: "Comunidad", href: "/comunidad",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=60",
    imgPos: "center 40%",
    items: [
      { label: "Muro de Oración", href: "/oracion" },
      { label: "Canal de Oración", href: "/canal-oracion" },
      { label: "Círculos de Oración", href: "/circulos-oracion" },
      { label: "Peticiones de Oración", href: "/peticiones" },
      { label: "Noticias", href: "/noticias" },
      { label: "Directorio", href: "/directorio" },
      { label: "Encuestas", href: "/encuestas" },
      { label: "Formularios", href: "/formularios" },
      { label: "Chat Pastoral", href: "/chat-pastoral" },
      { label: "Testimonios Multimedia", href: "/testimonios-multimedia" },
      { label: "Chat Comunitario", href: "/chat" },
      { label: "Muro de Fe", href: "/muro-de-fe" },
      { label: "Testimonios", href: "/testimonios" },
      { label: "Suscripciones", href: "/suscripciones" },
    ],
  },
  {
    label: "Ministerios", href: "/ministerios-hub",
    image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&q=60",
    imgPos: "center 30%",
    items: [
      { label: "SuperKids", href: "/superkids" },
      { label: "YouthVerse", href: "/youthverse" },
      { label: "Hijas del Rey", href: "/hijas-del-rey" },
      { label: "Hijos del Rey", href: "/hijos-del-rey" },
      { label: "Matrimonios", href: "/matrimonios" },
      { label: "Casas de Vida", href: "/casas-de-vida" },
      { label: "Casa Dashboard", href: "/casa-dashboard" },
      { label: "Voluntarios", href: "/voluntarios" },
      { label: "Panel Voluntarios", href: "/panel-voluntarios" },
    ],
  },

  // ── Media ──
  {
    label: "Media", href: "/mensajes-hub",
    image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&q=60",
    imgPos: "center 60%",
    items: [
      { label: "Predicaciones Recientes", href: "/blog-predicaciones" },
      { label: "Series", href: "/series-predicaciones" },
      { label: "Predicadores", href: "/predicadores", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/45f140b21_IMG_4099.jpg" },
      { label: "Audio & Podcasts", href: "/audio-sermones" },
      { label: "Galería", href: "/galeria" },
      { label: "En Vivo", href: "/transmision" },
    ],
  },

  // ── Location ──
  {
    label: "Encuéntranos en Michigan", href: "/campus",
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&q=60",
    imgPos: "center 50%",
    items: [
      { label: "Mapa y Ubicaciones", href: "/campus" },
      { label: "Virtual Tour", href: "/virtual-tour" },
    ],
  },

  // ── En Vivo ──
  {
    label: "En Vivo", href: "/transmision",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=60",
    imgPos: "center 45%",
    items: [
      { label: "Transmisión En Vivo", href: "/transmision" },
      { label: "YouTube", href: "https://www.youtube.com/@naciondefe" },
    ],
  },

  // ── Scripture ──
  {
    label: "Jeremías 29:11", href: null, isScripture: true,
    image: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=800&q=60",
    imgPos: "center 60%",
    subtitle: "Palabra para esta temporada",
  },

  // ── Leader Only ──
  {
    label: "Celebración Semanal", href: "/service-planner", leaderOnly: true,
    image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=60",
    imgPos: "center 40%",
    items: [
      { label: "Lumina Command", href: "/lumina" },
      { label: "Planificador", href: "/service-planner" },
      { label: "A/V Team", href: "/av-team" },
      { label: "Production Team", href: "/production-team" },
      { label: "Floor Managers", href: "/floor-managers" },
    ],
  },
];

export default HOME_TILES;