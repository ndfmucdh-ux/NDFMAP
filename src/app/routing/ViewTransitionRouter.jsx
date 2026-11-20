import { startTransition, useLayoutEffect, useRef, useState } from 'react';
import { Router } from 'react-router-dom';
import { createBrowserHistory } from '@remix-run/router';
import { applyTheme, initialTheme } from '@/components/home/ThemeToggle';

// Remember whether the browser already animated the last back/forward (iOS/Android
// edge swipe). Registered at module load so it runs before the router's own listener.
let lastPopHadUATransition = true;
window.addEventListener('popstate', (e) => {
  lastPopHadUATransition = e.hasUAVisualTransition !== false;
}, true);

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Drop-in BrowserRouter replacement: every route change (navigate, Link, Navigate,
 * back/forward) goes through the View Transitions API, so the old screen stays painted
 * until the new one has committed — no blank frame in between. Swipe gestures that the
 * browser already animated are rendered instantly (a second animation is what flashes).
 */
export default function ViewTransitionRouter({ children, future }) {
  const historyRef = useRef(null);
  if (!historyRef.current) historyRef.current = createBrowserHistory({ v5Compat: true });
  const history = historyRef.current;
  const [state, setState] = useState({ action: history.action, location: history.location });
  const pendingCommit = useRef(null);

  useLayoutEffect(() => history.listen(({ action, location }) => {
    // Page surface depends on the route (dark landing vs cream/slate app): re-sync the page and the
    // native web view colour on every navigation so swipe-back never reveals a mismatched colour.
    applyTheme(initialTheme());
    const update = () => startTransition(() => setState({ action, location }));
    const skip = typeof document.startViewTransition !== 'function'
      || reducedMotion()
      || (action === 'POP' && lastPopHadUATransition);
    if (skip) { update(); return; }

    pendingCommit.current?.(); // release a previous transition still waiting for its commit
    const vt = document.startViewTransition(() => new Promise((resolve) => {
      pendingCommit.current = resolve;
      window.setTimeout(resolve, 1200); // never freeze the screen on a slow page load
      update();
    }));
    // A newer navigation skips this transition on purpose; its promises reject with AbortError.
    vt.ready.catch(() => {});
    vt.updateCallbackDone.catch(() => {});
    vt.finished.catch(() => {});
  }), [history]);

  // New route committed to the DOM — let the transition capture it.
  useLayoutEffect(() => {
    pendingCommit.current?.();
    pendingCommit.current = null;
  }, [state]);

  return (
    <Router navigator={history} location={state.location} navigationType={state.action} future={future}>
      {children}
    </Router>
  );
}