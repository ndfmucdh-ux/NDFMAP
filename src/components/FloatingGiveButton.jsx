import { useState } from "react";
import { X, HandCoins } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import useDraggableFloat from "@/hooks/useDraggableFloat";

const HIDE_ON = ["/donaciones", "/sanctuary", "/admin"];
const DISMISS_KEY = "ndfm_give_dismissed";

export default function FloatingGiveButton() {
  const location = useLocation();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISS_KEY) === "1");
  const { ref, style, handlers, wasDragged } = useDraggableFloat("ndfm_give_pos", { right: 16, bottom: 130 });

  const handleDismiss = (e) => {
    e.stopPropagation();
    setDismissed(true);
    sessionStorage.setItem(DISMISS_KEY, "1");
  };

  const hidden = HIDE_ON.some(p => location.pathname.startsWith(p));
  if (hidden || dismissed) return null;

  return (
    <div ref={ref} className="hidden lg:flex z-[91] flex-col items-end" style={style} {...handlers}>
      <button
        onClick={handleDismiss}
        aria-label="Cerrar botón de ofrenda"
        className="mb-1 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-colors"
        style={{ minHeight: "unset", minWidth: "unset" }}
      >
        <X size={10} />
      </button>
      <button
        onClick={() => { if (!wasDragged()) { navigate("/donaciones"); window.scrollTo(0, 0); } }}
        className="w-14 h-14 rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(209,171,92,0.4)] hover:scale-105 active:scale-95 transition-transform bg-gradient-to-br from-ndfm-gold to-amber-600 border border-ndfm-gold/50"
        aria-label="Sembrar"
      >
        <HandCoins size={22} className="text-ndfm-dark" />
      </button>
    </div>
  );
}