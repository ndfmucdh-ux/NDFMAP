import { createContext, useContext, useState, useRef, useCallback, useEffect } from "react";

const AudioPlayerContext = createContext();

function extractPlainText(html) {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || "";
}

// Cache best voice
let cachedVoice = null;
let voicesLoaded = false;

function getBestSpanishVoice() {
  if (cachedVoice && voicesLoaded) return cachedVoice;
  const voices = window.speechSynthesis?.getVoices() || [];
  if (voices.length === 0) return null;
  voicesLoaded = true;
  const priorities = [
    v => v.name.includes("Paulina") && v.lang.startsWith("es"),
    v => v.name.includes("Mónica") && v.lang.startsWith("es"),
    v => v.name.includes("Monica") && v.lang.startsWith("es"),
    v => v.name.includes("Lola") && v.lang.startsWith("es"),
    v => v.name.includes("Jorge") && v.lang.startsWith("es"),
    v => v.name.includes("Google español") || v.name.includes("Google Spanish"),
    v => v.name.includes("Elvira") && v.lang.startsWith("es"),
    v => v.name.includes("Dalia") && v.lang.startsWith("es"),
    v => v.name.includes("Sabina") && v.lang.startsWith("es"),
    v => v.lang === "es-MX",
    v => v.lang === "es-US",
    v => v.lang.startsWith("es"),
  ];
  for (const test of priorities) {
    const found = voices.find(test);
    if (found) { cachedVoice = found; return found; }
  }
  cachedVoice = voices[0];
  return voices[0];
}

export function AudioPlayerProvider({ children }) {
  const [currentSermon, setCurrentSermon] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const [voiceName, setVoiceName] = useState("");
  const [minimized, setMinimized] = useState(false);
  const utterRef = useRef(null);

  // Load voices
  useEffect(() => {
    const load = () => {
      const v = getBestSpanishVoice();
      if (v) setVoiceName(v.name.split(" ").slice(0, 2).join(" "));
    };
    load();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = load;
    }
    return () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); };
  }, []);

  const playSermon = useCallback((sermon) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const text = sermon.title + ". " + extractPlainText(sermon.ai_summary || "");
    if (!text.trim()) return;

    setCurrentSermon(sermon);
    setMinimized(false);

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getBestSpanishVoice();
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    else utterance.lang = "es-MX";
    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.onstart = () => { setPlaying(true); setPaused(false); };
    utterance.onend = () => { setPlaying(false); setPaused(false); };
    utterance.onerror = () => { setPlaying(false); setPaused(false); };
    utterRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [rate]);

  const togglePlayPause = useCallback(() => {
    if (!window.speechSynthesis) return;
    if (playing && !paused) {
      window.speechSynthesis.pause();
      setPaused(true);
    } else if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else if (currentSermon) {
      playSermon(currentSermon);
    }
  }, [playing, paused, currentSermon, playSermon]);

  const stop = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
    setCurrentSermon(null);
  }, []);

  const cycleRate = useCallback(() => {
    const next = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? 2 : 1;
    setRate(next);
    if (playing && currentSermon) {
      window.speechSynthesis.cancel();
      setTimeout(() => {
        const text = currentSermon.title + ". " + extractPlainText(currentSermon.ai_summary || "");
        const utterance = new SpeechSynthesisUtterance(text);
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
  }, [rate, playing, currentSermon]);

  return (
    <AudioPlayerContext.Provider value={{
      currentSermon, playing, paused, rate, voiceName, minimized,
      playSermon, togglePlayPause, stop, cycleRate, setMinimized,
    }}>
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error("useAudioPlayer must be used within AudioPlayerProvider");
  return ctx;
}