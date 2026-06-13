import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { nativeHaptics } from "@/lib/native";

/**
 * Floating mobile back chevron — top-left, iOS-style.
 * Hidden on root route and on desktop.
 */
export default function MobileBackChevron() {
  const location = useLocation();
  const navigate = useNavigate();

  if (location.pathname === "/") return null;

  const handleBack = () => {
    nativeHaptics.impact('Light');
    // Use browser history directly — same mechanism as iOS swipe-back.
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <button
      onClick={handleBack}
      aria-label="Volver"
      className="lg:hidden fixed top-0 left-0 z-[52] flex items-center justify-center active:scale-90 transition-transform"
      style={{
        marginTop: "calc(env(safe-area-inset-top) + 9px)",
        marginLeft: 9,
        width: 46,
        height: 46,
        WebkitTapHighlightColor: "transparent",
      }}
    >
      {/* 46pt hit target (HIG ≥44pt); visible chip stays 40px */}
      <span
        className="w-10 h-10 rounded-full flex items-center justify-center text-white/70 active:text-ndfm-gold"
        style={{
          background: "rgba(28,28,30,0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "0.5px solid rgba(255,255,255,0.06)",
        }}
      >
        <ChevronLeft size={20} />
      </span>
    </button>
  );
}