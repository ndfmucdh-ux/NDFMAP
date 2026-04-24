import { useState, useEffect } from "react";
import { Heart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";

const TITHELY_URL = "https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec";

// Pages where the button should NOT appear (already has giving UI)
const HIDE_ON = ["/donaciones", "/sanctuary", "/admin"];

export default function FloatingGiveButton() {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [pulse, setPulse] = useState(true);

  // Reset dismiss on navigation
  useEffect(() => { setDismissed(false); }, [location.pathname]);

  // Stop pulse after 5s
  useEffect(() => { const t = setTimeout(() => setPulse(false), 5000); return () => clearTimeout(t); }, []);

  const hidden = HIDE_ON.some(p => location.pathname.startsWith(p));
  if (hidden || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        className="fixed bottom-24 left-4 lg:bottom-8 lg:left-8 z-[55] flex flex-col items-start gap-2"
      >
        <button onClick={() => setDismissed(true)} className="w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-colors">
          <X size={12} />
        </button>
        <a
          href={TITHELY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="relative flex items-center gap-2.5 bg-gradient-to-r from-[#1a1714] via-[#2a2318] to-[#1a1714] hover:from-[#2a2318] hover:via-[#3a3028] hover:to-[#2a2318] text-ndfm-gold border border-ndfm-gold/40 font-sans font-black text-[12px] tracking-[1px] uppercase px-5 py-3.5 rounded-full shadow-[0_8px_30px_rgba(209,171,92,0.25)] hover:shadow-[0_12px_40px_rgba(209,171,92,0.35)] hover:scale-105 active:scale-95 transition-all"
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
      </motion.div>
    </AnimatePresence>
  );
}