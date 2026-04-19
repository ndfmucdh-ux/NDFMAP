import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function TourBookmark({ currentStep, totalSteps, onRestore }) {
  const { user } = useAuth();
  const [savedStep, setSavedStep] = useState(null);
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // Load saved bookmark on mount
  useEffect(() => {
    if (!user) return;
    const saved = localStorage.getItem(`ndfm_tour_bookmark_${user.email}`);
    if (saved !== null) {
      const step = parseInt(saved);
      if (!isNaN(step) && step > 0 && step < totalSteps) {
        setSavedStep(step);
        setShowRestoreBanner(true);
        // Auto-hide banner after 6 seconds
        const timer = setTimeout(() => setShowRestoreBanner(false), 6000);
        return () => clearTimeout(timer);
      }
    }
  }, [user, totalSteps]);

  // Auto-save progress on step change
  useEffect(() => {
    if (!user || currentStep === 0) return;
    localStorage.setItem(`ndfm_tour_bookmark_${user.email}`, String(currentStep));
    setSavedStep(currentStep);
  }, [currentStep, user]);

  const handleSave = () => {
    if (!user) return;
    localStorage.setItem(`ndfm_tour_bookmark_${user.email}`, String(currentStep));
    setSavedStep(currentStep);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleRestore = () => {
    if (savedStep !== null) {
      onRestore(savedStep);
      setShowRestoreBanner(false);
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Restore banner */}
      {showRestoreBanner && savedStep !== null && savedStep !== currentStep && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          className="absolute top-full left-0 right-0 z-30 mx-4 mt-2"
        >
          <div className="bg-ndfm-gold/15 border border-ndfm-gold/30 rounded-xl px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <BookmarkCheck size={14} className="text-ndfm-gold shrink-0" />
              <p className="font-sans text-[11px] text-white/80">
                Tienes progreso guardado en el paso <span className="text-ndfm-gold font-bold">{savedStep + 1}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={handleRestore} className="font-sans text-[10px] font-bold bg-ndfm-gold text-ndfm-dark px-3 py-1.5 rounded-full">
                Continuar
              </button>
              <button onClick={() => setShowRestoreBanner(false)} className="font-sans text-[10px] text-white/40 px-2 py-1.5">
                ✕
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Save button */}
      <motion.button
        onClick={handleSave}
        whileTap={{ scale: 0.9 }}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all border ${
          justSaved
            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            : 'bg-white/5 border-white/10 text-white/40 hover:text-white/60'
        }`}
      >
        {justSaved ? <BookmarkCheck size={12} /> : <Bookmark size={12} />}
        {justSaved ? "¡Guardado!" : "Guardar"}
      </motion.button>
    </>
  );
}