export const translations = {
  es: {
    language: { label: 'Idioma', choose: 'Seleccionar idioma', active: 'Activo', spanish: 'Español', english: 'English' },
    nav: { main: 'Navegación principal', mobile: 'Navegación principal móvil', open: 'Abrir menú', search: 'Buscar', notifications: 'Notificaciones', groups: { home: 'Inicio', grow: 'Crecer', connect: 'Conectar', ministries: 'Ministerios', live: 'Vivir', give: 'Sembrar', firstSteps: 'Primeros pasos', profile: 'Mi perfil', leaders: 'Líderes', houses: 'Casas' } },
    home: { hero: { line1: 'Embajada del Reino', line2: 'Tu lugar de Destino', visit: 'Planear mi visita', message: 'Escuchar un mensaje', imageAlt: 'Nuestra comunidad reunida en Nación de Fe Michigan Campus' } },
    footer: { navigation: 'Enlaces del pie de página', network: 'Red apostólica', visit: 'Planear una visita', give: 'Sembrar', profile: 'Mi perfil', rights: 'Todos los derechos reservados.' },
    common: { continue: 'Elige cómo quieres continuar.', close: 'Cerrar', backHome: 'Página principal', explore: 'Explorar', learnMore: 'Conocer el ministerio', loading: 'Cargando', community: 'Comunidad', campus: 'Tu campus' }
  },
  en: {
    language: { label: 'Language', choose: 'Select language', active: 'Active', spanish: 'Español', english: 'English' },
    nav: { main: 'Main navigation', mobile: 'Main mobile navigation', open: 'Open menu', search: 'Search', notifications: 'Notifications', groups: { home: 'Home', grow: 'Grow', connect: 'Connect', ministries: 'Ministries', live: 'Live', give: 'Give', firstSteps: 'First steps', profile: 'My profile', leaders: 'Leaders', houses: 'Groups' } },
    home: { hero: { line1: 'Embassy of the Kingdom', line2: 'Your place of destiny', visit: 'Plan my visit', message: 'Listen to a message', imageAlt: 'Our community gathered at Nación de Fe Michigan Campus' } },
    footer: { navigation: 'Footer links', network: 'Apostolic network', visit: 'Plan a visit', give: 'Give', profile: 'My profile', rights: 'All rights reserved.' },
    common: { continue: 'Choose how you would like to continue.', close: 'Close', backHome: 'Home page', explore: 'Explore', learnMore: 'Learn about this ministry', loading: 'Loading', community: 'Community', campus: 'Your campus' }
  }
};

const englishLabels = {
  INICIO: 'Home', CRECER: 'Grow', CONECTAR: 'Connect', VIVIR: 'Live', YO: 'Me', 'LÍDERES': 'Leaders',
  Inicio: 'Home', Crecer: 'Grow', Conectar: 'Connect', Ministerios: 'Ministries', Vivir: 'Live', Sembrar: 'Give',
  'Primeros pasos': 'First steps', 'Mi perfil': 'My profile', Líderes: 'Leaders', Comunidad: 'Community', Oración: 'Prayer', Dar: 'Give', Eventos: 'Events', Mensajes: 'Messages', Media: 'Media',
  Devocionales: 'Devotionals', 'Biblia Interactiva': 'Interactive Bible', 'Planes de Lectura': 'Reading Plans', 'Clases de Discipulado': 'Discipleship Classes', 'Rutas de Aprendizaje': 'Learning Paths', 'Retos Espirituales': 'Spiritual Challenges', Mentoría: 'Mentorship', 'Notas Espirituales': 'Spiritual Notes', Noticias: 'News', 'Chat Comunitario': 'Community Chat', Testimonios: 'Testimonies', 'Muro de Fe': 'Faith Wall', Directorio: 'Directory', Miembros: 'Members', 'Muro de Oración': 'Prayer Wall', 'Círculos de Oración': 'Prayer Circles', 'Hub de Ministerios': 'Ministries Hub', Voluntarios: 'Volunteers', 'Casas de Vida': 'Life Groups', Calendario: 'Calendar', 'Categorías de Eventos': 'Event Categories', 'Blog de Predicaciones': 'Messages', Series: 'Series', Predicadores: 'Speakers', Galería: 'Gallery', 'En Vivo': 'Live', Dashboard: 'Dashboard', Tareas: 'Tasks', 'Personas CRM': 'People CRM', 'Chat Pastoral': 'Pastoral Chat', Planificador: 'Planner', Producción: 'Production', Administración: 'Administration', Reportes: 'Reports', Guardería: 'Nursery', 'Multi-Campus': 'Multi-Campus', Notificaciones: 'Notifications', Encuestas: 'Surveys', Formularios: 'Forms', Novedades: "What's new"
};

export const localizeNavigation = (items, lang) => items.map(item => ({
  ...item,
  label: lang === 'en' ? (englishLabels[item.label] || item.label) : item.label,
  sub: item.sub ? localizeNavigation(item.sub, lang) : item.sub,
  items: item.items ? localizeNavigation(item.items, lang) : item.items,
}));

const flattenKeys = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => {
  const path = prefix ? `${prefix}.${key}` : key;
  return child && typeof child === 'object' ? flattenKeys(child, path) : [path];
});

export const translationParity = {
  esOnly: flattenKeys(translations.es).filter(key => !flattenKeys(translations.en).includes(key)),
  enOnly: flattenKeys(translations.en).filter(key => !flattenKeys(translations.es).includes(key)),
};