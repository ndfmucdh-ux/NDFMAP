import { useLocation } from "react-router-dom";

/**
 * Route-level page wrapper. Renders instantly with no fade, so iOS swipe-back
 * never reveals an empty background between screens.
 */
export default function PageTransition({ children }) {
  const location = useLocation();

  return (
    <div
      key={location.pathname}
      data-route={location.pathname}
      className={location.pathname === '/' ? 'h-full min-h-0 no-global-pad bg-transparent' : 'no-global-pad bg-calm-bg'}
    >
      {children}
    </div>
  );
}