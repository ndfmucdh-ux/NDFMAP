import { useState } from "react";
import { Type, Sun, Moon, Volume2, VolumeX, Minus, Plus, Settings2 } from "lucide-react";

export default function ReadingControls({ fontSize, setFontSize, themeMode, setThemeMode, isDark }) {
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const stopAudio = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const startAudio = () => {
    const readingArea = document.getElementById("bible-reading-area");
    if (!readingArea) return;
    const text = readingArea.innerText;
    if (!text) return;

    stopAudio();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  const toggleAudio = () => {
    if (speaking) stopAudio();
    else startAudio();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border font-sans text-[12px] font-bold transition-all ${
          isDark
            ? "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/40 hover:text-ndfm-gold"
            : "bg-black/5 border-black/10 text-black/50 hover:border-ndfm-gold hover:text-ndfm-gold"
        }`}
      >
        <Settings2 size={14} /> Lectura
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[199]" onClick={() => setOpen(false)} />
          <div
            className={`fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] rounded-2xl border p-5 shadow-2xl z-[200] ${
              isDark
                ? "bg-[#1C1916] border-white/10"
                : "bg-white border-gray-200"
            }`}
          >
          <p className={`font-sans text-[10px] font-bold uppercase tracking-wider mb-3 ${isDark ? "text-ndfm-gold" : "text-ndfm-gold-deep"}`}>
            Personalizar Lectura
          </p>

          {/* Font Size */}
          <div className="mb-4">
            <label className={`font-sans text-[11px] font-semibold mb-2 block ${isDark ? "text-white/50" : "text-gray-500"}`}>
              <Type size={12} className="inline mr-1" /> Tamaño de letra
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setFontSize(Math.max(14, fontSize - 2))}
                className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${
                  isDark ? "bg-white/5 border-white/10 text-white/60 hover:bg-white/10" : "bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Minus size={14} />
              </button>
              <span className={`font-sans font-bold text-[14px] w-8 text-center ${isDark ? "text-white" : "text-gray-800"}`}>{fontSize}</span>
              <button
                onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${
                  isDark ? "bg-white/5 border-white/10 text-white/60 hover:bg-white/10" : "bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Plus size={14} />
              </button>
              <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-gray-200"}`}>
                <div className="h-full bg-ndfm-gold rounded-full" style={{ width: `${((fontSize - 14) / 18) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Theme */}
          <div className="mb-4">
            <label className={`font-sans text-[11px] font-semibold mb-2 block ${isDark ? "text-white/50" : "text-gray-500"}`}>
              Tema
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setThemeMode("light")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl font-sans text-[12px] font-bold border transition-all ${
                  !isDark ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 border-white/10 text-white/50 hover:border-white/20"
                }`}
              >
                <Sun size={14} /> Claro
              </button>
              <button
                onClick={() => setThemeMode("dark")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl font-sans text-[12px] font-bold border transition-all ${
                  isDark ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-gray-100 border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                <Moon size={14} /> Oscuro
              </button>
            </div>
          </div>

          {/* Audio */}
          <div>
            <label className={`font-sans text-[11px] font-semibold mb-2 block ${isDark ? "text-white/50" : "text-gray-500"}`}>
              Audio
            </label>
            <button
              onClick={toggleAudio}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-[12px] font-bold border transition-all ${
                speaking
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : isDark
                    ? "bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30 hover:text-ndfm-gold"
                    : "bg-gray-100 border-gray-200 text-gray-600 hover:border-ndfm-gold hover:text-ndfm-gold"
              }`}
            >
              {speaking ? <><VolumeX size={14} /> Detener Audio</> : <><Volume2 size={14} /> Escuchar Capítulo</>}
            </button>
          </div>
        </div>
        </>
      )}
    </div>
  );
}