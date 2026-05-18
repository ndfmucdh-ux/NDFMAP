import { useEffect, useState, useCallback } from "react";

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const AUTO_DISMISS_MS = 3400;

/**
 * FirstTimeSplash — Clean, minimal splash on pure black.
 * No framer-motion dependency — pure CSS animations for reliability.
 * Shows once per browser session.
 */
export default function FirstTimeSplash() {
  const [phase, setPhase] = useState(() => {
    if (sessionStorage.getItem("ndfm_splash_shown")) return "gone";
    return "enter";
  });

  useEffect(() => {
    if (phase === "gone") return;
    sessionStorage.setItem("ndfm_splash_shown", "1");
    const timer = setTimeout(() => setPhase("exit"), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase === "exit") {
      const t = setTimeout(() => setPhase("gone"), 600);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const dismiss = useCallback(() => {
    if (phase === "enter") setPhase("exit");
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      onClick={dismiss}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none cursor-pointer"
      style={{
        backgroundColor: "#000",
        opacity: phase === "exit" ? 0 : 1,
        transition: "opacity 0.6s ease-in-out",
      }}
    >
      {/* Logo — clean rounded square, no circle border */}
      <div
        className="relative mb-8"
        style={{
          animation: "splashLogoIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        }}
      >
        <div
          className="absolute inset-[-50px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(209,171,92,0.15) 0%, transparent 65%)",
            animation: "splashGlowPulse 3s ease-in-out infinite",
          }}
        />
        <img
          src={LOGO_URL}
          alt="NDFM"
          className="relative z-10 w-24 h-24 md:w-32 md:h-32 object-cover rounded-2xl"
          style={{
            boxShadow: "0 0 60px rgba(209,171,92,0.2), 0 0 120px rgba(209,171,92,0.08)",
          }}
        />
      </div>

      {/* Brand text */}
      <div style={{ animation: "splashTextIn 1s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both" }}>
        <h1
          className="font-serif font-black text-center tracking-[0.35em] uppercase"
          style={{
            fontSize: "clamp(20px, 5vw, 28px)",
            background: "linear-gradient(135deg, #f5e8c7 10%, #fcd34d 30%, #facc15 50%, #eab308 70%, #ca8a04 90%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          NDFM
        </h1>
        <p
          className="text-center font-sans text-[10px] font-bold tracking-[4px] uppercase mt-2"
          style={{ color: "rgba(209,171,92,0.4)" }}
        >
          Nación de Fe Michigan
        </p>
      </div>

      {/* Tap to enter */}
      <p
        className="absolute bottom-20 font-sans text-[10px] tracking-[3px] uppercase"
        style={{
          color: "rgba(209,171,92,0.25)",
          animation: "splashFadeLoop 2s ease-in-out infinite 1.8s",
          opacity: 0,
        }}
      >
        Toca para entrar
      </p>

      {/* Progress bar */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-40 h-px overflow-hidden" style={{ backgroundColor: "rgba(209,171,92,0.1)" }}>
        <div
          className="h-full"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(209,171,92,0.6), transparent)",
            animation: `splashProgressFill ${AUTO_DISMISS_MS}ms linear forwards`,
          }}
        />
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes splashLogoIn {
          0% { opacity: 0; transform: scale(0.6) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes splashTextIn {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes splashGlowPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes splashFadeLoop {
          0%, 100% { opacity: 0; }
          30%, 70% { opacity: 1; }
        }
        @keyframes splashProgressFill {
          0% { width: 0; }
          100% { width: 100%; }
        }
      ` }} />
    </div>
  );
}