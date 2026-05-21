import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Don't show if already dismissed this session or already installed
    if (sessionStorage.getItem("pwa_dismissed")) return;
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show after a short delay for better UX
      setTimeout(() => setShow(true), 3000);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === "accepted") {
      setShow(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShow(false);
    setDismissed(true);
    sessionStorage.setItem("pwa_dismissed", "1");
  };

  return (
    <AnimatePresence>
      {show && !dismissed && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 lg:left-auto lg:right-6 lg:w-[360px] z-[55] bg-ndfm-surface border border-ndfm-gold/25 rounded-2xl p-4 shadow-[0_8px_40px_rgba(0,0,0,0.5)]"
        >
          <button onClick={handleDismiss} aria-label="Cerrar" className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-white/40 hover:text-white/60 rounded-full" style={{ minHeight: 'unset', minWidth: 'unset' }}>
            <X size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
              <Download size={22} className="text-ndfm-gold" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[13px]">Instalar NDFM</p>
              <p className="font-sans text-[11px] text-white/45">Acceso rápido desde tu pantalla de inicio</p>
            </div>
          </div>
          <button
            onClick={handleInstall}
            className="w-full mt-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] py-2.5 rounded-xl hover:bg-ndfm-gold-light transition-colors active:scale-[0.97]"
          >
            Instalar App
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}