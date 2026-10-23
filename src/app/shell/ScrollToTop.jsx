import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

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
    const target = navType === 'POP' ? positions.get(location.key) || 0 : 0;
    window.scrollTo(0, target);
    if (target > 0) requestAnimationFrame(() => window.scrollTo(0, target));
  }, [location.key, navType]);

  return null;
}