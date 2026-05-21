import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { nativeHaptics } from "@/lib/native";

/**
 * Global iOS-style pull-to-refresh.
 * - Only active on mobile, when scrolled to the very top.
 * - Dispatches a global "app:refresh" event so pages can hook in if they want;
 *   default fallback is window.location.reload().
 * - Ignored when pull starts inside a scrollable container that isn't at top
 *   (so inner scroll panels still work).
 */
export default function GlobalPullToRefresh() {
  const [isMobile, setIsMobile] = useState(false);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const startYRef = useRef(0);
  const activeRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!isMobile) return;

    const TRIGGER = 70;
    const MAX = 110;

    const onStart = (e) => {
      if (window.scrollY > 2 || refreshing) return;
      // Don't hijack if touch started inside a scrollable element not at top
      let el = e.target;
      while (el && el !== document.body) {
        if (el.scrollTop && el.scrollTop > 0) return;
        el = el.parentElement;
      }
      startYRef.current = e.touches[0].clientY;
      activeRef.current = true;
    };

    const onMove = (e) => {
      if (!activeRef.current) return;
      const dy = e.touches[0].clientY - startYRef.current;
      if (dy <= 0) {
        setPull(0);
        return;
      }
      // Damped pull
      const damped = Math.min(MAX, Math.pow(dy, 0.85));
      setPull(damped);
    };

    const onEnd = async () => {
      if (!activeRef.current) return;
      activeRef.current = false;
      if (pull >= TRIGGER && !refreshing) {
        setRefreshing(true);
        nativeHaptics.impact("Medium");
        const handled = window.dispatchEvent(
          new CustomEvent("app:refresh", { cancelable: true })
        );
        // If no page handled it (default), do a soft reload
        setTimeout(() => {
          if (handled) window.location.reload();
        }, 400);
      } else {
        setPull(0);
      }
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: true });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
    };
  }, [isMobile, pull, refreshing]);

  if (!isMobile) return null;

  const visible = pull > 0 || refreshing;
  const progress = Math.min(1, pull / 70);

  return (
    <div
      aria-hidden={!visible}
      className="lg:hidden fixed left-0 right-0 z-[60] flex justify-center pointer-events-none"
      style={{
        top: `calc(env(safe-area-inset-top) + ${refreshing ? 16 : pull * 0.5}px)`,
        opacity: visible ? 1 : 0,
        transition: refreshing || pull > 0 ? "none" : "opacity 0.2s, top 0.25s",
      }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center"
        style={{
          background: "rgba(28,28,30,0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "0.5px solid rgba(255,255,255,0.1)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
          transform: refreshing ? "scale(1)" : `scale(${0.6 + progress * 0.4})`,
          transition: refreshing ? "transform 0.2s" : "none",
        }}
      >
        <RefreshCw
          size={18}
          className={`text-ndfm-gold ${refreshing ? "animate-spin" : ""}`}
          style={{
            transform: refreshing ? "none" : `rotate(${pull * 4}deg)`,
            opacity: refreshing ? 1 : 0.5 + progress * 0.5,
          }}
        />
      </div>
    </div>
  );
}