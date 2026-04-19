import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const NARRATION_CACHE = {};

export default function TourAudioNarration({ stepId, stepTitle, stepDescription }) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem("ndfm_tour_audio") === "true");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const utteranceRef = useRef(null);
  const currentStepRef = useRef(stepId);

  // Build narration text
  const narrationText = `${stepTitle}. ${stepDescription}`;

  const stopSpeech = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }, []);

  const startSpeech = useCallback((text) => {
    if (!window.speechSynthesis) return;
    stopSpeech();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-US";
    utterance.rate = 0.92;
    utterance.pitch = 1.05;

    // Try to get a Spanish voice
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice = voices.find(v => v.lang.startsWith("es")) || voices[0];
    if (spanishVoice) utterance.voice = spanishVoice;

    utterance.onstart = () => setPlaying(true);
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [stopSpeech]);

  // Stop on step change, then auto-play if enabled
  useEffect(() => {
    stopSpeech();
    currentStepRef.current = stepId;

    if (enabled) {
      // Small delay to let the slide animate in
      const timer = setTimeout(() => {
        if (currentStepRef.current === stepId) {
          startSpeech(narrationText);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [stepId, enabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem("ndfm_tour_audio", String(next));
    if (!next) {
      stopSpeech();
    } else {
      startSpeech(narrationText);
    }
  };

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all border ${
        enabled
          ? 'bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold'
          : 'bg-white/5 border-white/10 text-white/40 hover:text-white/60'
      }`}
    >
      {loading ? (
        <Loader2 size={12} className="animate-spin" />
      ) : playing ? (
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>
          <Volume2 size={12} />
        </motion.div>
      ) : enabled ? (
        <Volume2 size={12} />
      ) : (
        <VolumeX size={12} />
      )}
      {enabled ? (playing ? "Narrando..." : "Audio On") : "Audio"}
    </motion.button>
  );
}