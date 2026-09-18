import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * SwipeBackGuard — keeps iOS edge-swipe-back inside the app.
 *
 * The only job here is to make sure a back gesture never pops out of the SPA
 * into the pre-app (OAuth / cold-start) history entry. It deliberately does
 * NOT interfere with normal in-app back navigation: every real in-app entry is
 * marked, and only an unmarked entry (i.e. the pre-app one) is intercepted —
 * in which case we land on the member home instead of exiting.
 */
export default function SwipeBackGuard() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (window.__ndfm_swipe_guard_installed) return;
    window.__ndfm_swipe_guard_installed = true;

    // One sentinel entry behind the first screen so a back gesture at the
    // bottom of the stack has somewhere in-app to go.
    window.history.replaceState({ ...window.history.state, __ndfm_in_app: true }, "", window.location.href);

    const handlePopState = (event) => {
      if (event.state?.__ndfm_in_app) return; // genuine in-app history — let it through
      window.history.replaceState({ __ndfm_in_app: true }, "", window.location.href);
      navigate("/home", { replace: true });
    };

    window.addEventListener("popstate", handlePopState);
  }, [navigate]);

  // Mark every in-app navigation so popstate can tell app history from pre-app history.
  useEffect(() => {
    if (window.history.state && !window.history.state.__ndfm_in_app) {
      window.history.replaceState({ ...window.history.state, __ndfm_in_app: true }, "", window.location.href);
    }
  }, [location.key]);

  return null;
}