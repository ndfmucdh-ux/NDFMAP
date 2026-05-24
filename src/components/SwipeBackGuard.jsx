import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * SwipeBackGuard — prevents iOS edge-swipe-back (and browser back button)
 * from exiting the SPA into the OAuth/login flow.
 *
 * Why this is needed:
 * When the app is opened via PWA cold start, push notification, share link,
 * or any direct URL load, the browser history contains the OAuth landing
 * page BEFORE the SPA loaded. A back-swipe at that point navigates the
 * WKWebView out of the app and re-triggers Google login — effectively
 * logging the user out.
 *
 * The fix:
 * 1. On first mount, push a sentinel history entry pointing back to "/".
 *    This guarantees there is always at least ONE in-app history entry
 *    behind the current page.
 * 2. Listen for popstate. If the user reaches the sentinel (the very
 *    bottom of our in-app stack), redirect to "/" instead of letting the
 *    browser pop further back into the OAuth URL.
 *
 * This mirrors iOS native behavior where edge-swipe-back inside an app
 * never exits the app — it just goes to the previous in-app screen, or
 * does nothing at the root.
 */
export default function SwipeBackGuard() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Install sentinel ONCE per app session.
    if (!window.__ndfm_swipe_guard_installed) {
      window.__ndfm_swipe_guard_installed = true;

      // Push a sentinel state so back-swipe lands here instead of OAuth URL.
      window.history.pushState({ __ndfm_sentinel: true }, "", window.location.href);

      const handlePopState = (e) => {
        // If we somehow popped to a state without our sentinel marker AND
        // we're not on the home page, the next back would exit the app.
        // Re-install the sentinel and route to home.
        if (!e.state?.__ndfm_in_app && window.location.pathname !== "/") {
          window.history.pushState({ __ndfm_sentinel: true }, "", window.location.href);
          navigate("/", { replace: true });
        }
      };

      window.addEventListener("popstate", handlePopState);
    }
  }, [navigate]);

  // Mark every in-app navigation with a flag so popstate can distinguish
  // genuine in-app history from the pre-SPA OAuth entry.
  useEffect(() => {
    if (window.history.state && !window.history.state.__ndfm_in_app) {
      window.history.replaceState(
        { ...window.history.state, __ndfm_in_app: true },
        "",
        window.location.href
      );
    }
  }, [location.pathname]);

  return null;
}