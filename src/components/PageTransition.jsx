import { useLocation } from "react-router-dom";

/**
 * Route-level page wrapper.
 * Keeps one page mounted at a time, reserves full viewport height, and respects
 * reduced-motion preferences for production accessibility.
 */
export default function PageTransition({ children }) {
  const location = useLocation();

  return (
    <div
      key={location.pathname}
      data-route={location.pathname}
      className={location.pathname === '/' ? 'h-full min-h-0 no-global-pad bg-transparent' : 'min-h-screen bg-transparent motion-safe:animate-[fadeIn_0.2s_ease-out] motion-reduce:animate-none'}
    >
      {children}
    </div>
  );
}