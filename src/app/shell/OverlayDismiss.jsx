import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { findTopOverlay, closeButtonReachable, closeOverlay } from '@/lib/overlayDismiss';
import useSwipeDownDismiss from '@/hooks/useSwipeDownDismiss';
import { releaseStaleLock } from '@/lib/scrollLock';

/**
 * App-wide safety net so nobody gets stuck in an open card: every pop-up can be
 * swiped down to close, and a close button appears when the pop-up's own one is
 * missing or hidden under the iPhone status bar.
 */
export default function OverlayDismiss() {
  const [overlay, setOverlay] = useState(null);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    let frame;
    const scan = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const top = findTopOverlay();
        if (!top) releaseStaleLock();
        setOverlay(top);
        setShowButton(!!top && !closeButtonReachable(top));
      });
    };
    const observer = new MutationObserver(scan);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', scan);
    scan();
    return () => { observer.disconnect(); window.removeEventListener('resize', scan); cancelAnimationFrame(frame); };
  }, []);

  useSwipeDownDismiss(overlay);

  if (!overlay || !showButton) return null;
  return createPortal(
    <button
      type="button"
      onClick={() => closeOverlay(overlay)}
      aria-label="Cerrar"
      className="fixed right-3 z-[2147483000] flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white shadow-lg"
      style={{ top: 'calc(env(safe-area-inset-top) + 10px)' }}
    >
      <X size={22} aria-hidden="true" />
    </button>,
    document.body,
  );
}