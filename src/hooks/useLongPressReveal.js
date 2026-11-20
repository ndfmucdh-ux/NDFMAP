import { useRef, useState, useCallback } from 'react';

/** Admin-only tools that appear on demand: press and hold a card (or right-click) to show/hide them. */
export default function useLongPressReveal(enabled) {
  const [show, setShow] = useState(false);
  const timer = useRef(null);
  const fired = useRef(false);

  const clear = () => { clearTimeout(timer.current); };
  const start = useCallback(() => {
    if (!enabled) return;
    fired.current = false;
    clear();
    timer.current = setTimeout(() => { fired.current = true; setShow(s => !s); }, 480);
  }, [enabled]);

  const bind = enabled ? {
    onPointerDown: start,
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onContextMenu: (e) => { e.preventDefault(); setShow(s => !s); },
  } : {};

  /** Call from a click handler: true when the click is the tail of a long press and must be ignored. */
  const consumed = () => { const f = fired.current; fired.current = false; return f; };
  return { show: enabled && show, bind, consumed, hide: () => setShow(false) };
}