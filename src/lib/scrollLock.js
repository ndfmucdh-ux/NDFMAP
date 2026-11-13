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

/** Safety net: if no pop-up holds a lock, make sure the page can scroll. */
export function releaseStaleLock() {
  if (locks === 0) apply(false);
}