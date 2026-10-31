import { applyTheme, initialTheme } from '@/components/home/ThemeToggle';

/**
 * Back-forward cache support. The app registers no unload/beforeunload listeners
 * (they would disable bfcache). On an instant bfcache restore we re-apply the
 * page surface colour and let components re-sync via a 'bfcache-restore' event.
 */
export function installBfcacheHandlers() {
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    applyTheme(initialTheme());
    window.dispatchEvent(new CustomEvent('bfcache-restore'));
  });
}