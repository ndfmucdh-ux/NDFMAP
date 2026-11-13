import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { releaseStaleLock } from '@/lib/scrollLock';

// Scroll position per history entry, so swiping back lands where the user left.
const positions = new Map();
let activeKey = null;

export default function ScrollToTop() {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const save = () => { if (activeKey) positions.set(activeKey, window.scrollY); };
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, []);

  // Before paint: new screens start at the top, back/forward restores the old spot.
  useLayoutEffect(() => {
    activeKey = location.key;
    releaseStaleLock();
    const target = navType === 'POP' ? positions.get(location.key) || 0 : 0;
    window.scrollTo(0, target);
    if (target === 0) return undefined;

    // Content loads after mount, so keep re-applying until the page is tall enough
    // (max ~800ms) or the user starts scrolling on their own.
    let frame;
    let cancelled = false;
    const started = performance.now();
    const stop = () => { cancelled = true; };
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('wheel', stop, { passive: true, once: true });
    const tick = () => {
      if (cancelled) return;
      window.scrollTo(0, target);
      if (Math.abs(window.scrollY - target) > 2 && performance.now() - started < 800) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('wheel', stop);
    };
  }, [location.key, navType]);

  return null;
}