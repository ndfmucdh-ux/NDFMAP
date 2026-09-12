import { useEffect, useState, useCallback } from "react";
import { BRAND_ASSETS } from '@/lib/brandAssets';
const AUTO_DISMISS_MS = 3000;

export default function FirstTimeSplash() {
  const [phase, setPhase] = useState(() => {
    if (window.location.pathname === '/' || sessionStorage.getItem("ndfm_splash_shown")) return "gone";
    return "enter";
  });

  useEffect(() => {
    if (phase === "gone") return;
    sessionStorage.setItem("ndfm_splash_shown", "1");
    const timer = setTimeout(() => setPhase("exit"), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase !== "exit") return;
    const t = setTimeout(() => setPhase("gone"), 500);
    return () => clearTimeout(t);
  }, [phase]);

  const dismiss = useCallback(() => {
    if (phase === "enter") setPhase("exit");
  }, [phase]);

  if (phase === "gone") return null;

  const isExiting = phase === "exit";

  return (
    <div
      onClick={dismiss}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none cursor-pointer"
      style={{
        background: "#000000",
        opacity: isExiting ? 0 : 1,
        transition: "opacity 0.5s ease-out",
      }}
    >
      {/* Logo — bigger, prominent */}
      <div
        className="mb-5"
        style={{
          opacity: 0,
          transform: "scale(0.85)",
          animation: "splashReveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards",
        }}
      >
        <img
          src={BRAND_ASSETS.church}
          alt="Nación de Fe Michigan Campus"
          className="w-40 h-36 md:w-52 md:h-44 object-contain"
        />
      </div>

      {/* Brand */}
      <div
        className="flex flex-col items-center"
        style={{
          opacity: 0,
          animation: "splashReveal 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.5s forwards",
        }}
      >
        <h1
          className="font-serif font-black text-center tracking-[0.3em] uppercase"
          style={{
            fontSize: "clamp(20px, 5vw, 28px)",
            color: "#D1AB5C",
          }}
        >
          NDFM
        </h1>
        <p
          className="text-center font-sans text-[9px] font-bold tracking-[3px] uppercase mt-1.5"
          style={{ color: "rgba(209,171,92,0.35)" }}
        >
          Nación de Fe Michigan
        </p>
        <p
          className="text-center font-sans text-[8px] font-bold tracking-[2.5px] uppercase mt-1"
          style={{ color: "rgba(209,171,92,0.22)" }}
        >
          Awaken Apostolic Network
        </p>
        <img src={BRAND_ASSETS.awaken} alt="Awaken Apostolic Network" className="w-40 h-16 object-contain mt-3" />
      </div>

      {/* Minimal progress line */}
      <div
        className="absolute bottom-16 left-1/2 -translate-x-1/2 w-12 h-[2px] rounded-full overflow-hidden"
        style={{ background: "rgba(209,171,92,0.1)" }}
      >
        <div
          className="h-full rounded-full"
          style={{
            background: "rgba(209,171,92,0.5)",
            animation: `splashBar ${AUTO_DISMISS_MS}ms linear forwards`,
          }}
        />
      </div>

      {/* keyframes moved to index.css */}
    </div>
  );
}