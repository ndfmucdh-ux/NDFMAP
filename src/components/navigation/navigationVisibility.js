import { canonicalSpaceUrl } from '@/components/remodel/spaceRoutes';
import { ministryIdentity } from '@/components/ministry/ministryCatalog';
// Presentation-only retirement: saved records and ministry history are preserved.
const HIDDEN_PATHS = new Set(['/red-fcd', '/directorio-fcd', '/sermones-fcd', '/tienda-fcd', '/multi-site-fcd', '/apostoles', '/ap-claribel-mojica', '/casas-de-vida', '/multi-site-ucdh', '/multi-campus', '/casa-dashboard']);
export function isHiddenDestination(href) {
  if (!href) return false;
  const path = String(href).split(/[?#]/)[0].replace(/\/$/, '').toLowerCase();
  return HIDDEN_PATHS.has(path);
}
export function visibleNavigation(items = []) {
  const titles = { '/crecer': 'Crecer', '/oracion': 'Oración', '/calendario': 'Eventos e inscripciones', '/mensajes': 'Mensajes y series', '/primeros-pasos': 'Primeros pasos', '/mentoria': 'Mentoría' };
  const seen = new Set();
  return items.filter(item => !isHiddenDestination(item.href)).map(item => {
    const canonical = canonicalSpaceUrl(item.href);
    const path = canonical?.split('?')[0];
    const identity = ministryIdentity(item.href);
    return { ...item, href: item.items && titles[path] ? path : canonical,
      label: item.items ? item.label : canonical?.includes('area=') ? item.label : identity?.name || titles[path] || item.label,
      ...(item.items ? { items: visibleNavigation(item.items) } : {}),
      ...(item.sub ? { sub: visibleNavigation(item.sub) } : {}),
    };
  }).filter(item => {
    if (!item.href) return true;
    if (seen.has(item.href)) return false;
    seen.add(item.href); return true;
  });
}