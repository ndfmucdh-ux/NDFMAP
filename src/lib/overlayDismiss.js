// Finds the top-most open pop-up and closes it the way the pop-up itself expects.
const SKIP = '.landing-page, .splash-bg, [data-state], [vaul-drawer], [data-no-dismiss]';
const CLOSE_BTN = 'button[aria-label*="errar" i], button[aria-label*="close" i], button:has(> svg.lucide-x)';

function isOverlay(el) {
  if (el.matches(SKIP) || el.closest('[data-state]')) return false;
  const s = getComputedStyle(el);
  if (s.pointerEvents === 'none' || s.visibility === 'hidden' || s.display === 'none') return false;
  if ((parseInt(s.zIndex, 10) || 0) < 40) return false;
  const alpha = s.backgroundColor.match(/rgba?\(([^)]+)\)/)?.[1].split(',')[3];
  const translucent = alpha !== undefined && +alpha > 0 && +alpha < 1;
  return translucent || el.getAttribute('aria-modal') === 'true' || !!el.querySelector('[role="dialog"], [aria-modal="true"]');
}

export function findTopOverlay() {
  const list = [...document.querySelectorAll('.fixed.inset-0')].filter(isOverlay);
  return list.sort((a, b) => (parseInt(getComputedStyle(a).zIndex, 10) || 0) - (parseInt(getComputedStyle(b).zIndex, 10) || 0)).pop() || null;
}

export function findCloseButton(overlay) {
  return [...overlay.querySelectorAll(CLOSE_BTN)].find((b) => b.offsetParent !== null) || null;
}

// A close button tucked under the iPhone status bar (or off screen) can't be tapped.
export function closeButtonReachable(overlay) {
  const btn = findCloseButton(overlay);
  if (!btn) return false;
  const r = btn.getBoundingClientRect();
  const minTop = window.matchMedia('(pointer: coarse)').matches ? 44 : 0;
  return r.top >= minTop && r.bottom <= window.innerHeight && r.width > 0;
}

export function closeOverlay(overlay) {
  const btn = findCloseButton(overlay);
  if (btn) { btn.click(); return; }
  // Most pop-ups close when their backdrop is tapped.
  overlay.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

// True when the finger is inside content that is scrolled down — then a downward drag scrolls instead.
export function insideScrolledContent(target, overlay) {
  for (let el = target; el && el !== overlay.parentElement; el = el.parentElement) {
    if (el.matches?.('input, textarea, select, [contenteditable="true"], .leaflet-container, [role="slider"]')) return true;
    if (el.scrollTop > 0 && el.scrollHeight > el.clientHeight) return true;
  }
  return false;
}