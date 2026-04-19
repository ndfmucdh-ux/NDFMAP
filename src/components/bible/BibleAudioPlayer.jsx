import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Play, Pause, SkipForward, X } from "lucide-react";

export default function BibleAudioPlayer({ bookName, chapter, verses, isDark }) {
  const [playing, setPlaying] = useState(false);
  const [currentVerse, setCurrentVerse] = useState(0);
  const [visible, setVisible] = useState(false);
  const [rate, setRate] = useState(1);
  const synthRef = useRef(null);

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  // Reset when chapter changes
  useEffect(() => {
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setCurrentVerse(0);
  }, [bookName, chapter]);

  const speak = (startIdx) => {
    if (!window.speechSynthesis || !verses.length) return;
    window.speechSynthesis.cancel();

    const idx = startIdx ?? currentVerse;
    if (idx >= verses.length) {
      setPlaying(false);
      setCurrentVerse(0);
      return;
    }

    const v = verses[idx];
    const utt = new SpeechSynthesisUtterance(`Versículo ${v.verse}. ${v.text}`);
    utt.lang = "es-MX";
    utt.rate = rate;

    // Try to pick a Spanish voice
    const voices = window.speechSynthesis.getVoices();
    const esVoice = voices.find(vc => vc.lang.startsWith("es"));
    if (esVoice) utt.voice = esVoice;

    utt.onend = () => {
      const next = idx + 1;
      setCurrentVerse(next);
      if (next < verses.length) {
        speak(next);
      } else {
        setPlaying(false);
        setCurrentVerse(0);
      }
    };

    synthRef.current = utt;
    setCurrentVerse(idx);
    window.speechSynthesis.speak(utt);
  };

  const handlePlay = () => {
    if (playing) {
      window.speechSynthesis?.cancel();
      setPlaying(false);
    } else {
      setPlaying(true);
      setVisible(true);
      speak(currentVerse);
    }
  };

  const handleSkip = () => {
    window.speechSynthesis?.cancel();
    const next = currentVerse + 1;
    if (next < verses.length) {
      setCurrentVerse(next);
      speak(next);
    } else {
      setPlaying(false);
      setCurrentVerse(0);
    }
  };

  const handleClose = () => {
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setVisible(false);
    setCurrentVerse(0);
  };

  const progress = verses.length > 0 ? ((currentVerse + 1) / verses.length) * 100 : 0;

  if (!verses.length) return null;

  return (
    <>
      {/* Trigger button */}
      {!visible && (
        <button
          onClick={() => { setVisible(true); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all bg-gradient-to-r ${
            isDark ? 'from-amber-500/15 to-orange-500/10 border-amber-400/30 text-amber-400 hover:from-amber-500/25' : 'from-amber-50 to-orange-50 border-amber-200 text-amber-600 hover:border-amber-300'
          }`}
        >
          <Volume2 size={14} />
          <span className="font-sans text-[11px] font-bold">Escuchar Capítulo</span>
        </button>
      )}

      {/* Floating player */}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className={`mt-4 rounded-2xl border p-4 ${
              isDark ? 'bg-gradient-to-r from-[#1C1916] to-[#211F1A] border-ndfm-gold/15' : 'bg-gradient-to-r from-amber-50/50 to-white border-amber-200/30'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Volume2 size={14} className="text-ndfm-gold" />
                <span className={`font-sans text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-ndfm-gold/70' : 'text-amber-600'}`}>
                  Audio — {bookName} {chapter}
                </span>
              </div>
              <button onClick={handleClose} className={`p-1 rounded-full ${isDark ? 'text-white/30 hover:text-white/60' : 'text-gray-400 hover:text-gray-600'}`}>
                <X size={14} />
              </button>
            </div>

            {/* Progress bar */}
            <div className={`h-1.5 rounded-full overflow-hidden mb-3 ${isDark ? 'bg-white/8' : 'bg-gray-200'}`}>
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-ndfm-gold to-amber-400"
                animate={{ width: `${playing ? progress : 0}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Play/Pause */}
                <button
                  onClick={handlePlay}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    playing
                      ? 'bg-ndfm-gold text-ndfm-dark shadow-gold'
                      : isDark ? 'bg-white/10 text-white hover:bg-ndfm-gold hover:text-ndfm-dark' : 'bg-amber-100 text-amber-700 hover:bg-ndfm-gold hover:text-ndfm-dark'
                  }`}
                >
                  {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
                </button>

                {/* Skip */}
                <button
                  onClick={handleSkip}
                  disabled={!playing}
                  className={`p-2 rounded-full transition-colors disabled:opacity-30 ${isDark ? 'text-white/50 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <SkipForward size={16} />
                </button>
              </div>

              {/* Verse indicator */}
              <span className={`font-sans text-[11px] font-bold ${isDark ? 'text-white/40' : 'text-gray-400'}`}>
                {playing ? `v.${verses[currentVerse]?.verse || 1} de ${verses.length}` : `${verses.length} versículos`}
              </span>

              {/* Speed control */}
              <div className="flex items-center gap-1">
                {[0.75, 1, 1.25, 1.5].map(r => (
                  <button
                    key={r}
                    onClick={() => setRate(r)}
                    className={`px-2 py-1 rounded-lg font-sans text-[9px] font-bold transition-all ${
                      rate === r
                        ? 'bg-ndfm-gold text-ndfm-dark'
                        : isDark ? 'text-white/30 hover:text-white/50' : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}