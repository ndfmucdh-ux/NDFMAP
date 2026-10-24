import { useEffect } from 'react';
import { closeOverlay, insideScrolledContent } from '@/lib/overlayDismiss';

const CLOSE_AT = 110; // px dragged down before letting go closes the pop-up

// iOS-style pull-down-to-close for whichever pop-up is currently open.
export default function useSwipeDownDismiss(overlay) {
  useEffect(() => {
    if (!overlay) return undefined;
    let startX = 0, startY = 0, dy = 0, tracking = false, dragging = false;

    const reset = (animate) => {
      overlay.style.transition = animate ? 'transform 220ms ease, opacity 220ms ease' : '';
      overlay.style.transform = '';
      overlay.style.opacity = '';
    };
    const onStart = (e) => {
      if (e.touches.length !== 1 || insideScrolledContent(e.target, overlay)) return;
      tracking = true; dragging = false; dy = 0;
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    };
    const onMove = (e) => {
      if (!tracking) return;
      const mx = e.touches[0].clientX - startX;
      dy = e.touches[0].clientY - startY;
      if (!dragging) {
        if (dy < 8 || Math.abs(dy) < Math.abs(mx) * 1.5) { if (Math.abs(mx) > 12 || dy < -8) tracking = false; return; }
        dragging = true;
        overlay.style.transition = 'none';
      }
      e.preventDefault();
      overlay.style.transform = `translate3d(0, ${Math.max(0, dy)}px, 0)`;
      overlay.style.opacity = String(Math.max(0.4, 1 - dy / 600));
    };
    const onEnd = () => {
      if (!tracking) return;
      tracking = false;
      if (!dragging) return;
      if (dy > CLOSE_AT) { reset(false); closeOverlay(overlay); } else reset(true);
    };

    overlay.addEventListener('touchstart', onStart, { passive: true });
    overlay.addEventListener('touchmove', onMove, { passive: false });
    overlay.addEventListener('touchend', onEnd);
    overlay.addEventListener('touchcancel', onEnd);
    return () => {
      overlay.removeEventListener('touchstart', onStart);
      overlay.removeEventListener('touchmove', onMove);
      overlay.removeEventListener('touchend', onEnd);
      overlay.removeEventListener('touchcancel', onEnd);
      reset(false);
    };
  }, [overlay]);
}