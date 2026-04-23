import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BRANDS = ["Divine Designs", "Holy DNA", "UCDH Collective", "NDFM"];
const STORAGE_KEY = "ndfm_splash_seen";
const AUTO_DISMISS_MS = 3200;

export default function FirstTimeSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
      localStorage.setItem(STORAGE_KEY, "1");
      const t = setTimeout(() => setVisible(false), AUTO_DISMISS_MS);
      return () => clearTimeout(t);
    }
  }, []);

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
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative z-10 text-center px-8 max-w-lg"
          >
            {/* Animated cross symbol */}
            <div className="mx-auto mb-12 w-28 h-28 border border-amber-300/50 rounded-full flex items-center justify-center splash-cross-spin">
              <span className="text-7xl text-amber-200/80 leading-none" style={{ fontFamily: "serif" }}>✝︎</span>
            </div>

            <h1 className="font-serif font-black text-amber-100 tracking-widest leading-none mb-6" style={{ fontSize: "clamp(36px, 10vw, 60px)" }}>
              Bienvenido a<br />
              <span className="text-ndfm-gold">Nación de Fe</span>
            </h1>

            <p className="font-serif text-amber-200/70 text-[17px] md:text-[20px] leading-relaxed max-w-sm mx-auto">
              Un espacio sagrado donde la fe, la belleza y la comunidad fluyen juntas.
            </p>

            {/* Branding words */}
            <div className="mt-14 flex flex-wrap justify-center gap-x-7 gap-y-3">
              {BRANDS.map((b, i) => (
                <motion.span
                  key={b}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.15, duration: 0.6 }}
                  className="splash-brand-text font-serif text-[11px] md:text-[13px] font-medium tracking-[2px] uppercase"
                >
                  {b}
                </motion.span>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="mt-16 text-amber-400/50 text-[10px] tracking-[3px] uppercase splash-pulse"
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