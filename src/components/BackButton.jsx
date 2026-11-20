import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { nativeHaptics } from "@/lib/native";
import { useEmbeddedSpace } from '@/components/remodel/EmbeddedSpaceContext';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Back button that mirrors iOS swipe-back behavior:
 * - If there's real history, go back (navigate(-1))
 * - Otherwise fall back to a safe route
 *
 * We track our own "has prior page" flag because window.history.length
 * is unreliable in PWAs and WKWebView — it can include external pages.
 */
export default function BackButton({ fallback = "/home", iconOnly = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const embedded = useEmbeddedSpace();
  const { t } = useLanguage();

  const handleBack = (e) => {
    e.preventDefault();
    nativeHaptics.impact('Light');

    // React Router records an in-app index; browser history length can include
    // OAuth and external entries in WKWebView, so only trust the in-app index.
    if (typeof window.history.state?.idx === "number" && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallback, { replace: true, state: { from: location.pathname } });
    }
  };

  // In-page pills are retired: the header (iconOnly) is the single back control.
  if (embedded || !iconOnly) return null;
  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={t('common.backAria')}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-body text-xs font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-calm-sage ${iconOnly ? 'h-11 w-11 text-calm-accent hover:bg-calm-sand' : 'h-11 w-11 bg-calm-paper text-calm-ink border border-calm-line hover:bg-calm-sand lg:h-auto lg:w-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:text-calm-muted lg:hover:bg-transparent lg:hover:text-calm-accent'}`}
    >
      <ArrowLeft size={22} aria-hidden="true" className={iconOnly ? '' : 'lg:h-3.5 lg:w-3.5'} />
      {!iconOnly && <span className="hidden lg:inline">{t('common.back')}</span>}
    </button>
  );
}