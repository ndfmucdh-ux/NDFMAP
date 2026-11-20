export const LEGACY_SPACES = {
  '/devocionales': ['/crecer', 'devocionales'], '/biblia': ['/crecer', 'biblia'],
  '/planes-lectura': ['/crecer', 'planes'], '/clases-discipulado': ['/crecer', 'clases'],
  '/rutas': ['/crecer', 'rutas'], '/retos': ['/crecer', 'retos'],
  '/canal-oracion': ['/oracion', 'salas'], '/circulos-oracion': ['/oracion', 'circulos'],
  '/peticiones': ['/oracion', 'peticiones'], '/muro-oracion': ['/oracion', 'peticiones'],
  '/muro-de-fe': ['/testimonios'], '/testimonios-multimedia': ['/testimonios', 'video'],
  '/categorias-eventos': ['/calendario', 'agenda'], '/registro-eventos': ['/calendario', 'reservar'],
  '/blog-predicaciones': ['/mensajes', 'mensajes'], '/series-predicaciones': ['/mensajes', 'series'],
  '/mensajes-hub': ['/mensajes', 'mensajes'],
  '/primeros-pasos-hub': ['/primeros-pasos', 'clase'], '/onboarding': ['/primeros-pasos', 'bienvenida'], '/visita': ['/primeros-pasos', 'bienvenida'],
  '/nuevos-creyentes': ['/primeros-pasos', 'fe'], '/ministerio-mentores': ['/mentoria', 'mentores'],
  '/superkids': ['/nacion-kids'], '/youthverse': ['/next-gen'],
  '/hijos-del-rey': ['/k-mens'], '/hijas-del-rey': ['/k-womens'],
};
export function canonicalSpaceUrl(href) {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return href;
  const url = new URL(href, 'https://local.invalid');
  const mapping = LEGACY_SPACES[url.pathname];
  if (!mapping) return href;
  url.pathname = mapping[0];
  if (mapping[1]) url.searchParams.set('area', mapping[1]);
  return url.pathname + url.search + url.hash;
}
export const CALM_ROUTES = ['/home', '/mas', '/comunidad', '/crecer', '/oracion', '/calendario', '/mensajes', '/primeros-pasos', '/mentoria', '/ministerios-hub', '/nacion-kids', '/generacion-de-fe', '/next-gen', '/next-level', '/k-mens', '/k-womens', '/matrimonios', '/red-ucdh', '/multi-site-ucdh', '/leaders-dashboard', '/leaders-hub'];
export const isCalmRoute = pathname => CALM_ROUTES.includes(pathname);