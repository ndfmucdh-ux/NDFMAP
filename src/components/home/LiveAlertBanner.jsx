import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Radio } from "lucide-react";

/**
 * LiveAlertBanner — Detects if a service is currently live (Sunday 10:45AM–1:30PM ET)
 * and shows an elegant pulsing banner that links to the livestream.
 */
function isLiveNow() {
  const now = new Date();
  // Convert to Eastern Time
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const day = et.getDay(); // 0 = Sunday
  const h = et.getHours();
  const m = et.getMinutes();
  const mins = h * 60 + m;
  // Sunday between 10:45 AM (645) and 1:30 PM (810)
  return day === 0 && mins >= 645 && mins <= 810;
}

export default function LiveAlertBanner() {
  const navigate = useNavigate();
  const [live, setLive] = useState(false);

  useEffect(() => {
    setLive(isLiveNow());
    const id = setInterval(() => setLive(isLiveNow()), 60000);
    return () => clearInterval(id);
  }, []);

  if (!live) return null;

  return (
    <button
      onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
      className="w-full flex items-center justify-center gap-3 py-3.5 px-4 relative overflow-hidden group active:scale-[0.99] transition-transform"
      style={{
        background: "linear-gradient(90deg, rgba(220,38,38,0.15) 0%, rgba(220,38,38,0.08) 50%, rgba(220,38,38,0.15) 100%)",
        borderBottom: "1px solid rgba(220,38,38,0.2)",
      }}
    >
      {/* Animated sweep */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(239,68,68,0.12) 50%, transparent 100%)",
          animation: "liveSweep 3s ease-in-out infinite",
        }}
      />

      <div className="relative flex items-center gap-2.5 z-10">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
        </span>
        <Radio size={14} className="text-red-400" />
        <span className="font-sans text-[12px] font-black text-red-300 uppercase tracking-[2px]">
          EN VIVO AHORA
        </span>
        <span className="font-sans text-[11px] text-white/50 hidden sm:inline">
          — Toca para unirte a la celebración
        </span>
        <span className="font-sans text-[11px] text-white/50 sm:hidden">
          — Únete →
        </span>
      </div>

      <style>{`
        @keyframes liveSweep {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
      `}</style>
    </button>
  );
}