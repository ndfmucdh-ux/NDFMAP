// Presentation-only retirement: saved records and ministry history are preserved.
const HIDDEN_PATHS = new Set(['/red-fcd', '/directorio-fcd', '/sermones-fcd', '/tienda-fcd', '/multi-site-fcd', '/apostoles', '/ap-claribel-mojica']);
export function isHiddenDestination(href) {
  if (!href) return false;
  const path = String(href).split(/[?#]/)[0].replace(/\/$/, '').toLowerCase();
  return HIDDEN_PATHS.has(path);
}
export function visibleNavigation(items = []) {
  return items.filter(item => !isHiddenDestination(item.href)).map(item => ({
    ...item,
    ...(item.items ? { items: visibleNavigation(item.items) } : {}),
    ...(item.sub ? { sub: visibleNavigation(item.sub) } : {}),
  }));
}