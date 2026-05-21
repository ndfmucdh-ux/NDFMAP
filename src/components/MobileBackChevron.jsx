import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { nativeHaptics } from "@/lib/native";

/**
 * Floating back chevron for mobile. Shown on every page except "/".
 * Mirrors iOS swipe-back: navigate(-1) when history exists, else fallback to "/".
 * Positioned top-left, opposite the existing top-right action icons in MobileTabBar.
 */
export default function MobileBackChevron() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (pathname === "/") return null;

  const handleBack = () => {
    nativeHaptics.impact("Light");
    const depth = parseInt(sessionStorage.getItem("__nav_depth") || "0", 10);
    if (depth > 1) navigate(-1);
    else navigate("/", { replace: true });
  };

  return (
    <button
      onClick={handleBack}
      aria-label="Volver"
      className="lg:hidden fixed top-0 left-0 z-[52] flex items-center justify-center text-white/70 active:text-ndfm-gold active:scale-90 transition-all"
      style={{
        marginTop: "calc(env(safe-area-inset-top) + 12px)",
        marginLeft: 12,
        width: 40,
        height: 40,
        borderRadius: 9999,
        background: "rgba(28,28,30,0.75)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "0.5px solid rgba(255,255,255,0.06)",
      }}
    >
      <ChevronLeft size={22} />
    </button>
  );
}