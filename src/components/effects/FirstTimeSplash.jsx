import { useEffect, useState } from "react";
import { BRAND_ASSETS, BRAND_NAMES } from '@/lib/brandAssets';

const SHOW_MS = 1800;

export default function FirstTimeSplash() {
  const [phase, setPhase] = useState(() =>
    window.location.pathname === '/' || sessionStorage.getItem("ndfm_splash_shown") ? "gone" : "enter");

  useEffect(() => {
    if (phase !== "enter") return;
    sessionStorage.setItem("ndfm_splash_shown", "1");
    const t = setTimeout(() => setPhase("exit"), SHOW_MS);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "exit") return;
    const t = setTimeout(() => setPhase("gone"), 400);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "gone") return null;

  const logo = (src, alt, delay) => (
    <img src={src} alt={alt} className="h-20 w-20 object-contain"
      style={{ opacity: 0, transform: "scale(0.9)", animation: `splashReveal 0.6s cubic-bezier(0.22,1,0.36,1) ${delay}s forwards` }} />
  );

  return (
    <div onClick={() => setPhase("exit")}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-calm-bg select-none"
      style={{ opacity: phase === "exit" ? 0 : 1, transition: "opacity 0.4s ease-out" }}>
      <div className="flex items-center gap-6">
        {logo(BRAND_ASSETS.church, BRAND_NAMES.church, 0.05)}
        <span className="h-12 w-px bg-calm-line" style={{ opacity: 0, animation: "splashReveal 0.4s ease-out 0.3s forwards" }} />
        {logo(BRAND_ASSETS.awaken, BRAND_NAMES.network, 0.25)}
      </div>
      <p className="mt-6 font-body text-xs uppercase tracking-widest text-calm-muted"
        style={{ opacity: 0, animation: "splashReveal 0.5s ease-out 0.5s forwards" }}>{BRAND_NAMES.church}</p>
    </div>
  );
}