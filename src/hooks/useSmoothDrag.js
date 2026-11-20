import { useRef, useState, useCallback } from "react";

const MARGIN = 12;
const MIN_BOTTOM = 76;
const SLOT = 64; // 56px button + 8px gap

/**
 * Smooth draggable floating button. While dragging it moves with a GPU transform (no re-renders);
 * on release it glides to the nearest screen edge and the spot is remembered.
 * Position is { side: 'left' | 'right', bottom: px }.
 */
export default function useSmoothDrag(storageKey, defaultPos) {
  const [pos, setPos] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey)) || defaultPos; } catch { return defaultPos; }
  });
  const ref = useRef(null);
  const st = useRef({ active: false, moved: false });

  const onPointerDown = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    st.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY, rect: el.getBoundingClientRect(), dx: 0, dy: 0 };
    el.style.transition = "none";
    el.setPointerCapture?.(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e) => {
    const s = st.current;
    const el = ref.current;
    if (!s.active || !el) return;
    let dx = e.clientX - s.sx;
    let dy = e.clientY - s.sy;
    if (!s.moved && Math.hypot(dx, dy) < 6) return;
    s.moved = true;
    const { rect } = s;
    dx = Math.max(MARGIN - rect.left, Math.min(window.innerWidth - MARGIN - rect.right, dx));
    dy = Math.max(MARGIN - rect.top, Math.min(window.innerHeight - MIN_BOTTOM + 0 - rect.bottom, dy));
    s.dx = dx; s.dy = dy;
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.08)`;
  }, []);

  const onPointerUp = useCallback((e) => {
    const s = st.current;
    const el = ref.current;
    if (!s.active || !el) return;
    s.active = false;
    el.releasePointerCapture?.(e.pointerId);
    if (!s.moved) return;
    const { rect, dx, dy } = s;
    const centerX = rect.left + dx + rect.width / 2;
    const side = centerX < window.innerWidth / 2 ? "left" : "right";
    const targetLeft = side === "left" ? MARGIN : window.innerWidth - MARGIN - rect.width;
    // Snap to a shared grid so every floating button lines up in one column, stacked above the AI icon.
    const rawBottom = Math.max(MIN_BOTTOM, window.innerHeight - (rect.top + dy + rect.height));
    const bottom = MIN_BOTTOM + Math.round((rawBottom - MIN_BOTTOM) / SLOT) * SLOT;
    el.style.transition = "transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1)";
    el.style.transform = `translate3d(${targetLeft - rect.left}px, ${dy + rawBottom - bottom}px, 0)`;
    setTimeout(() => {
      el.style.transition = "none";
      el.style.transform = "";
      const next = { side, bottom };
      setPos(next);
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* ignore */ }
    }, 250);
  }, [storageKey]);

  return {
    ref,
    pos,
    wasDragged: () => st.current.moved,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}