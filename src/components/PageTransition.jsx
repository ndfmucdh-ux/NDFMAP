import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Route-level page wrapper. Forward navigation (PUSH/REPLACE) gets a short
 * transform + opacity slide-in; back/forward (POP, incl. iOS swipe-back) is instant.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const navType = useNavigationType();
  const isHome = location.pathname === '/';
  // Browsers with View Transitions animate the whole screen already; never double-animate.
  const animate = !isHome && navType !== 'POP' && typeof document.startViewTransition !== 'function';

  return (
    <div
      key={location.pathname}
      data-route={location.pathname}
      className={`${isHome ? 'h-full min-h-0 bg-transparent' : 'bg-calm-bg'} no-global-pad${animate ? ' page-enter' : ''}`}
    >
      {children}
    </div>
  );
}