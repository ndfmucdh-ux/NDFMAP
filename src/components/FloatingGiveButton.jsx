import { useState, useEffect } from "react";
import { Heart, X } from "lucide-react";
import { useLocation } from "react-router-dom";

const TITHELY_URL = "https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec";
const HIDE_ON = ["/donaciones", "/sanctuary", "/admin"];
const DISMISS_KEY = "ndfm_give_dismissed";

export default function FloatingGiveButton() {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISS_KEY) === "1");
  const [pulse, setPulse] = useState(true);

  useEffect(() => { const t = setTimeout(() => setPulse(false), 5000); return () => clearTimeout(t); }, []);

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem(DISMISS_KEY, "1");
  };

  const hidden = HIDE_ON.some(p => location.pathname.startsWith(p));
  if (hidden || dismissed) return null;

  return (
    <div className="fixed bottom-[calc(60px+env(safe-area-inset-bottom)+12px)] left-4 lg:bottom-8 lg:left-8 z-[51] flex flex-col items-start gap-2 animate-[fadeIn_0.3s_ease-out]">
      <button onClick={handleDismiss} className="w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-colors" style={{ minHeight: "unset", minWidth: "unset" }}>
        <X size={12} />
      </button>
      <a
        href={TITHELY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex items-center gap-2.5 bg-gradient-to-r from-[#1a1714] via-[#2a2318] to-[#1a1714] hover:from-[#2a2318] hover:via-[#3a3028] hover:to-[#2a2318] text-ndfm-gold border border-ndfm-gold/40 font-sans font-black text-[12px] tracking-[1px] uppercase px-5 py-3.5 rounded-full shadow-[0_8px_30px_rgba(209,171,92,0.25)] hover:shadow-[0_12px_40px_rgba(209,171,92,0.35)] active:scale-95 transition-all"
        style={{ minHeight: "unset" }}
      >
        <Heart size={16} className="fill-ndfm-gold text-ndfm-gold" />
        Sembrar
        {pulse && (
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
          </span>
        )}
      </a>
    </div>
  );
}