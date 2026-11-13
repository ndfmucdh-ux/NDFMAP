// One shared, ref-counted page scroll lock for every pop-up in the app.
// Releasing always clears the lock completely, so overlapping pop-ups can never
// leave the page frozen (the mouse wheel would stop working).
let locks = 0;

function apply(locked) {
  const value = locked ? 'hidden' : '';
  document.documentElement.style.overflow = value;
  document.body.style.overflow = value;
}

export function lockScroll() {
  locks += 1;
  apply(true);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) apply(false);
  };
}

/**
 * Safety net: when no pop-up is actually open, undo any scroll freeze left behind —
 * ours, or the one the menu dialogs leave on <body> when the page changes while
 * they are closing (that one blocks the mouse wheel and taps).
 */
export function releaseStaleLock() {
  if (locks > 0) return;
  if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return;
  apply(false);
  const body = document.body;
  if (body.hasAttribute('data-scroll-locked')) body.removeAttribute('data-scroll-locked');
  if (body.style.pointerEvents === 'none') body.style.pointerEvents = '';
}