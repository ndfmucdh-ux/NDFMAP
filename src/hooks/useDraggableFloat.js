import { useState, useRef, useCallback } from "react";

/**
 * Makes a fixed-position element draggable via touch/mouse.
 * Returns { ref, style, handlers } to spread onto the container.
 * Position is stored in state so React re-renders on move.
 */
export default function useDraggableFloat(storageKey, defaultPos = { right: 16, bottom: 80 }) {
  const saved = storageKey ? (() => {
    try { const v = sessionStorage.getItem(storageKey); return v ? JSON.parse(v) : null; } catch { return null; }
  })() : null;

  const [pos, setPos] = useState(saved || defaultPos);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const moved = useRef(false);

  const onStart = useCallback((clientX, clientY, el) => {
    dragging.current = true;
    moved.current = false;
    const rect = el.getBoundingClientRect();
    offset.current = { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const onMove = useCallback((clientX, clientY, el) => {
    if (!dragging.current) return;
    moved.current = true;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const newLeft = clientX - offset.current.x;
    const newTop = clientY - offset.current.y;
    // Convert to right/bottom for fixed positioning
    const r = Math.max(0, Math.min(window.innerWidth - w, window.innerWidth - newLeft - w));
    const b = Math.max(0, Math.min(window.innerHeight - h, window.innerHeight - newTop - h));
    setPos({ right: r, bottom: b });
  }, []);

  const onEnd = useCallback(() => {
    dragging.current = false;
    if (storageKey) {
      setPos(p => { sessionStorage.setItem(storageKey, JSON.stringify(p)); return p; });
    }
  }, [storageKey]);

  const containerRef = useRef(null);

  const handlers = {
    onTouchStart: (e) => {
      const t = e.touches[0];
      onStart(t.clientX, t.clientY, e.currentTarget);
    },
    onTouchMove: (e) => {
      const t = e.touches[0];
      onMove(t.clientX, t.clientY, e.currentTarget);
    },
    onTouchEnd: () => onEnd(),
    onMouseDown: (e) => {
      onStart(e.clientX, e.clientY, e.currentTarget);
      const onMM = (ev) => onMove(ev.clientX, ev.clientY, containerRef.current);
      const onMU = () => { onEnd(); window.removeEventListener("mousemove", onMM); window.removeEventListener("mouseup", onMU); };
      window.addEventListener("mousemove", onMM);
      window.addEventListener("mouseup", onMU);
    },
  };

  const style = {
    position: "fixed",
    right: pos.right,
    bottom: pos.bottom,
    touchAction: "none",
    userSelect: "none",
    WebkitUserSelect: "none",
  };

  return { ref: containerRef, style, handlers, wasDragged: () => moved.current };
}