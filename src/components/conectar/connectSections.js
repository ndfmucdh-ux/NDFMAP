/** Default Conectar destinations, grouped. Admin edits (PageSetting "comunidad-tiles") merge over these by href. */
export const CONNECT_GROUPS = [
  { id: 'share', label: 'Comparte y conversa', label_en: 'Share and talk' },
  { id: 'pray', label: 'Oremos juntos', label_en: 'Pray together' },
  { id: 'belong', label: 'Pertenece y sirve', label_en: 'Belong and serve' },
];

export const DEFAULT_SECTIONS = [
  { group: 'share', label: 'Chat Comunitario', label_en: 'Community Chat', desc: 'Canales en tiempo real para oración, eventos y discipulado.', desc_en: 'Real-time channels for prayer, events, and discipleship.', href: '/chat', image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=70' },
  { group: 'share', label: 'Testimonios y Muro de Fe', label_en: 'Testimonies & Faith Wall', desc: 'Celebra lo que el Padre hace, por escrito o en video.', desc_en: 'Celebrate what the Father is doing, in writing or on video.', href: '/testimonios', image: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=900&q=70' },
  { group: 'pray', label: 'Muro de Oración', label_en: 'Prayer Wall', desc: 'Presenta tus peticiones y ora por otros.', desc_en: 'Share your requests and pray for others.', href: '/oracion', image: 'https://images.unsplash.com/photo-1476234251651-f353703a034d?w=900&q=70' },
  { group: 'pray', label: 'Canal de Oración', label_en: 'Prayer Channel', desc: 'Intercesión en vivo con la familia NDFM.', desc_en: 'Live intercession with the NDFM family.', href: '/canal-oracion', image: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=900&q=70' },
  { group: 'pray', label: 'Círculos de Oración', label_en: 'Prayer Circles', desc: 'Pequeños grupos que oran con propósito.', desc_en: 'Small groups praying with purpose.', href: '/circulos-oracion', image: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=900&q=70' },
  { group: 'belong', label: 'Casas de Vida', label_en: 'Life Groups', desc: 'Grupos en hogares para crecer en comunidad.', desc_en: 'Home groups to grow in community.', href: '/casas-de-vida', image: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=900&q=70' },
  { group: 'belong', label: 'Directorio', label_en: 'Directory', desc: 'Conecta con la familia, grupos y voluntarios.', desc_en: 'Connect with the family, groups, and volunteers.', href: '/directorio', image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=900&q=70' },
  { group: 'belong', label: 'Noticias', label_en: 'News', desc: 'Lo último que sucede en nuestra casa.', desc_en: 'The latest from our church family.', href: '/noticias', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&q=70' },
  { group: 'belong', label: 'Voluntarios', label_en: 'Volunteers', desc: 'Sirve con tus dones en un equipo.', desc_en: 'Serve with your gifts on a team.', href: '/voluntarios', image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=900&q=70' },
  { group: 'belong', label: 'Nuevo aquí', label_en: 'New here', desc: 'Conoce los pasos para conectarte a la familia.', desc_en: 'Discover the steps to connect with our family.', href: '/onboarding', image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=900&q=70' },
];

/** Merge saved admin tiles over the defaults (by href); saved-only tiles are appended. */
export function mergeSections(saved) {
  if (!Array.isArray(saved)) return DEFAULT_SECTIONS;
  const byHref = Object.fromEntries(saved.filter(s => s?.href).map(s => [s.href, s]));
  const merged = DEFAULT_SECTIONS.map(d => ({ ...d, ...(byHref[d.href] || {}), image: byHref[d.href]?.image || d.image, group: byHref[d.href]?.group || d.group }));
  const retired = ['/muro-de-fe', '/testimonios-multimedia'];
  const custom = saved.filter(s => s?.href && !retired.includes(s.href) && !DEFAULT_SECTIONS.some(d => d.href === s.href)).map(s => ({ group: 'belong', ...s }));
  return [...merged, ...custom];
}