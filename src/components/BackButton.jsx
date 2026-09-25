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
export default function BackButton({ fallback = "/home" }) {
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

  if (embedded) return null;
  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={t('common.backAria')}
      className="hidden lg:inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-white/70 hover:text-ndfm-gold active:scale-95 transition-all duration-200"
    >
      <ArrowLeft size={14} />
      {t('common.back')}
    </button>
  );
}