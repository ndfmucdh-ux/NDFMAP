import { useRef } from 'react';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;
export const clampZoom = z => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

/** Drag with one finger/mouse to move, pinch with two fingers or scroll the wheel to zoom. */
export default function useCropGestures(setCrop) {
  const pointers = useRef(new Map());
  const pinch = useRef(0);

  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const onPointerDown = e => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) pinch.current = distance();
  };

  const onPointerMove = e => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      setCrop(c => ({ ...c, x: c.x + e.clientX - prev.x, y: c.y + e.clientY - prev.y }));
    } else if (pointers.current.size === 2) {
      const d = distance();
      if (pinch.current) setCrop(c => ({ ...c, zoom: clampZoom(c.zoom * (d / pinch.current)) }));
      pinch.current = d;
    }
  };

  const onPointerUp = e => {
    pointers.current.delete(e.pointerId);
    pinch.current = pointers.current.size === 2 ? distance() : 0;
  };

  const onWheel = e => setCrop(c => ({ ...c, zoom: clampZoom(c.zoom * (e.deltaY < 0 ? 1.08 : 0.92)) }));

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onWheel };
}