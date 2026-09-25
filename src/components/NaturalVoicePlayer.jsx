import { useState, useRef, useEffect, useCallback } from "react";
import { Play, Pause, FastForward, Volume2, Loader2, Square } from "lucide-react";
import { motion } from "framer-motion";

/**
 * NaturalVoicePlayer — Enhanced TTS with natural voice selection.
 * Uses browser speechSynthesis with best available Spanish voice.
 * 
 * Props:
 *  - text: string (plain text to read)
 *  - htmlContent: string (HTML to extract text from)
 *  - title: string (optional, prepended to speech)
 *  - compact: boolean (smaller pill style)
 *  - label: string (button label override)
 */

// Cache best voice selection
let cachedVoice = null;
let voicesLoaded = false;

function getBestSpanishVoice() {
  if (cachedVoice && voicesLoaded) return cachedVoice;
  
  const voices = window.speechSynthesis?.getVoices() || [];
  if (voices.length === 0) return null;
  voicesLoaded = true;

  // Priority: natural/premium voices first, then any Spanish voice
  const priorities = [
    // iOS / macOS premium voices
    v => v.name.includes("Paulina") && v.lang.startsWith("es"),
    v => v.name.includes("Mónica") && v.lang.startsWith("es"),
    v => v.name.includes("Monica") && v.lang.startsWith("es"),
    v => v.name.includes("Lola") && v.lang.startsWith("es"),
    v => v.name.includes("Jorge") && v.lang.startsWith("es"),
    // Google premium
    v => v.name.includes("Google español") || v.name.includes("Google Spanish"),
    // Microsoft premium
    v => v.name.includes("Elvira") && v.lang.startsWith("es"),
    v => v.name.includes("Dalia") && v.lang.startsWith("es"),
    v => v.name.includes("Sabina") && v.lang.startsWith("es"),
    // Any es-MX or es-US voice (usually more natural)
    v => v.lang === "es-MX",
    v => v.lang === "es-US",
    // Any Spanish voice
    v => v.lang.startsWith("es"),
  ];

  for (const test of priorities) {
    const found = voices.find(test);
    if (found) { cachedVoice = found; return found; }
  }

  cachedVoice = voices[0];
  return voices[0];
}

function extractPlainText(html) {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || "";
}

export default function NaturalVoicePlayer({
  text,
  htmlContent,
  title = "",
  compact = false,
  label = "Escuchar",
}) {
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rate, setRate] = useState(1);
  const [voiceName, setVoiceName] = useState("");
  const utterRef = useRef(null);
  const restartTimer = useRef(null);

  // Ensure voices are loaded
  useEffect(() => {
    const loadVoices = () => {
      const v = getBestSpanishVoice();
      if (v) setVoiceName(v.name.split(" ").slice(0, 2).join(" "));
    };
    loadVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    }
    return () => {
      clearTimeout(restartTimer.current);
      if (window.speechSynthesis) {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
        if (utterRef.current) {
          utterRef.current.onstart = utterRef.current.onend = utterRef.current.onerror = null;
          utterRef.current.onpause = utterRef.current.onresume = null;
          window.speechSynthesis.cancel();
        }
      }
    };
  }, []);

  const getFullText = useCallback(() => {
    let body = text || extractPlainText(htmlContent) || "";
    if (title) body = title + ". " + body;
    return body;
  }, [text, htmlContent, title]);

  const handlePlay = () => {
    if (!window.speechSynthesis) return;

    if (playing && !paused) {
      // Pause
      window.speechSynthesis.pause();
      setPaused(true);
      return;
    }

    if (paused) {
      // Resume
      window.speechSynthesis.resume();
      setPaused(false);
      return;
    }

    // Start new
    setLoading(true);
    window.speechSynthesis.cancel();

    const fullText = getFullText();
    if (!fullText.trim()) { setLoading(false); return; }

    const utterance = new SpeechSynthesisUtterance(fullText);
    const voice = getBestSpanishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "es-MX";
    }

    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => { setLoading(false); setPlaying(true); setPaused(false); };
    utterance.onend = () => { setPlaying(false); setPaused(false); };
    utterance.onerror = () => { setPlaying(false); setPaused(false); setLoading(false); };
    utterance.onpause = () => setPaused(true);
    utterance.onresume = () => setPaused(false);

    utterRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
  };

  const cycleRate = () => {
    const next = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? 2 : 1;
    setRate(next);
    // If currently playing, restart with new rate
    if (playing) {
      handleStop();
      clearTimeout(restartTimer.current);
      restartTimer.current = setTimeout(() => {
        const fullText = getFullText();
        const utterance = new SpeechSynthesisUtterance(fullText);
        const voice = getBestSpanishVoice();
        if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
        else utterance.lang = "es-MX";
        utterance.rate = next;
        utterance.pitch = 1.0;
        utterance.onstart = () => { setPlaying(true); setPaused(false); };
        utterance.onend = () => { setPlaying(false); setPaused(false); };
        utterance.onerror = () => { setPlaying(false); setPaused(false); };
        utterRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      }, 100);
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/15 px-3 py-1.5 rounded-full">
        <button onClick={handlePlay} className="w-6 h-6 rounded-full bg-ndfm-gold text-ndfm-dark flex items-center justify-center">
          {loading ? <Loader2 size={10} className="animate-spin" /> : playing && !paused ? <Pause size={10} /> : <Play size={10} className="ml-0.5" />}
        </button>
        <span className="font-sans text-[9px] font-bold text-ndfm-gold">{playing ? (paused ? "Pausado" : "Narrando") : label}</span>
        {playing && (
          <button onClick={handleStop} className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
            <Square size={8} className="text-ndfm-gold" />
          </button>
        )}
        <button onClick={cycleRate} className="text-ndfm-gold font-sans text-[9px] font-bold flex items-center gap-0.5">
          <FastForward size={9} /> {rate}x
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-ndfm-gold/10 border border-ndfm-gold/20 p-2 px-3 rounded-full">
      <motion.button
        onClick={handlePlay}
        whileTap={{ scale: 0.9 }}
        className="w-9 h-9 rounded-full bg-ndfm-gold text-ndfm-dark flex items-center justify-center hover:scale-105 transition-transform shadow-md"
      >
        {loading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : playing && !paused ? (
          <Pause size={14} className="fill-current" />
        ) : (
          <Play size={14} className="fill-current ml-0.5" />
        )}
      </motion.button>
      <div className="flex flex-col">
        <span className="font-sans font-bold text-[10px] text-ndfm-gold uppercase tracking-wider">
          {playing ? (paused ? "Pausado" : "Reproduciendo") : label}
        </span>
        {voiceName && (
          <span className="font-sans text-[8px] text-white/30">{voiceName}</span>
        )}
      </div>
      {playing && (
        <>
          <div className="w-px h-5 bg-ndfm-gold/30" />
          {/* Audio wave animation */}
          <div className="flex items-end gap-[2px] h-4">
            {[0, 1, 2, 3, 4].map(i => (
              <motion.div
                key={i}
                className="w-[2px] bg-ndfm-gold rounded-full"
                animate={paused ? { height: 4 } : { height: [4, 12 + Math.random() * 4, 6, 14 + Math.random() * 2, 4] }}
                transition={paused ? {} : { duration: 0.8 + i * 0.1, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </div>
          <button onClick={handleStop} className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <Square size={10} className="text-ndfm-gold" />
          </button>
        </>
      )}
      <div className="w-px h-5 bg-ndfm-gold/30" />
      <button onClick={cycleRate} className="text-ndfm-gold font-sans font-bold text-[11px] flex items-center gap-1">
        <FastForward size={12} /> {rate}x
      </button>
    </div>
  );
}