import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LOGO_URL = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
const AUTO_DISMISS_MS = 3200;

export default function FirstTimeSplash() {
  const [visible, setVisible] = useState(() => {
    // Only show once per browser session
    if (sessionStorage.getItem("ndfm_splash_shown")) return false;
    return true;
  });

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem("ndfm_splash_shown", "1");
    const t = setTimeout(() => setVisible(false), AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [visible]);

  const dismiss = useCallback(() => setVisible(false), []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          onClick={dismiss}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none splash-bg"
        >
          {/* Ambient glow */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,#fbbf24_0%,transparent_60%)]" />

          {/* Content */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 flex flex-col items-center px-8"
          >
            {/* Animated logo with golden glow */}
            <motion.div
              initial={{ scale: 0.4, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative mb-10"
            >
              {/* Gold glow — CSS pulse, no JS animation loop */}
              <div
                className="absolute inset-[-40px] rounded-full animate-pulse"
                style={{ background: "radial-gradient(circle, rgba(209,171,92,0.35) 0%, rgba(209,171,92,0.1) 40%, transparent 70%)" }}
              />
              {/* Spinning ring accent — CSS animation, not framer-motion */}
              <div
                className="absolute inset-[-14px] rounded-full splash-cross-spin"
                style={{ background: "conic-gradient(from 0deg, transparent 0%, rgba(209,171,92,0.4) 15%, transparent 30%, transparent 50%, rgba(245,224,173,0.3) 65%, transparent 80%)" }}
              />
              {/* Logo image */}
              <img
                src={LOGO_URL}
                alt="NDFM"
                className="w-28 h-28 md:w-36 md:h-36 rounded-full object-cover border-2 border-ndfm-gold/50 relative z-10"
                style={{ boxShadow: "0 0 40px rgba(209,171,92,0.35), 0 0 80px rgba(209,171,92,0.15)" }}
              />
            </motion.div>

            {/* NDFM — UCDH text */}
            <motion.h1
              initial={{ opacity: 0, y: 16, letterSpacing: "0.3em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.45em" }}
              transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="splash-brand-text font-serif font-black text-[22px] md:text-[28px] tracking-[0.45em] uppercase"
            >
              NDFM — UCDH
            </motion.h1>

            {/* Tap to enter */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="mt-14 text-amber-400/40 text-[10px] tracking-[3px] uppercase splash-pulse"
            >
              Toca para entrar
            </motion.p>
          </motion.div>

          {/* Progress bar */}
          <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-48 h-px bg-amber-900/50 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-transparent via-amber-400 to-transparent splash-progress" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}