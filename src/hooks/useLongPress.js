import { useRef, useCallback } from "react";

/**
 * Returns onTouchStart, onTouchEnd, onTouchMove handlers.
 * Fires `onLongPress()` after `delay` ms of touch.
 */
export default function useLongPress(onLongPress, delay = 500) {
  const timer = useRef(null);
  const moved = useRef(false);

  const start = useCallback((e) => {
    moved.current = false;
    timer.current = setTimeout(() => {
      if (!moved.current) {
        if (window.navigator?.vibrate) window.navigator.vibrate(30);
        onLongPress(e);
      }
    }, delay);
  }, [onLongPress, delay]);

  const end = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const move = useCallback(() => {
    moved.current = true;
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return { onTouchStart: start, onTouchEnd: end, onTouchMove: move };
}