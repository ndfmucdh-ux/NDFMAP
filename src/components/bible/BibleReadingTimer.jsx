import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Timer, Play, Pause, RotateCcw, X, Flame } from "lucide-react";

const PRESETS = [
  { label: "5 min", seconds: 300, color: "from-emerald-500 to-teal-400" },
  { label: "10 min", seconds: 600, color: "from-sky-500 to-blue-400" },
  { label: "15 min", seconds: 900, color: "from-violet-500 to-purple-400" },
  { label: "25 min", seconds: 1500, color: "from-amber-500 to-orange-400" },
];

export default function BibleReadingTimer({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [duration, setDuration] = useState(600);
  const [remaining, setRemaining] = useState(600);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setCompleted(true);
            // Vibrate if available
            if (window.navigator?.vibrate) window.navigator.vibrate([200, 100, 200]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setRemaining(duration);
    setCompleted(false);
  };

  const selectPreset = (seconds) => {
    clearInterval(intervalRef.current);
    setDuration(seconds);
    setRemaining(seconds);
    setRunning(false);
    setCompleted(false);
  };

  const pct = duration > 0 ? ((duration - remaining) / duration) * 100 : 0;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.06)]' : 'bg-white border-amber-200/40 shadow-lg'}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5"
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={running ? { scale: [1, 1.15, 1], boxShadow: ["0 0 10px rgba(234,179,8,0.2)", "0 0 25px rgba(234,179,8,0.4)", "0 0 10px rgba(234,179,8,0.2)"] } : {}}
            transition={running ? { repeat: Infinity, duration: 2 } : {}}
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${running ? 'bg-gradient-to-br from-amber-500/30 to-orange-500/20' : isDark ? 'bg-white/8' : 'bg-amber-100'}`}
          >
            <Timer size={18} className={running ? "text-amber-400" : "text-ndfm-gold"} />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[15px] ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {running ? "Lectura en curso..." : completed ? "¡Sesión completa!" : "Timer de Lectura"}
            </p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/40' : 'text-gray-500'}`}>
              {running ? `${mins}:${String(secs).padStart(2, '0')} restante` : "Enfócate en la Palabra"}
            </p>
          </div>
        </div>
        {running && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
          >
            <Flame size={18} className="text-amber-400" />
          </motion.div>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4">
              {/* Timer display */}
              <div className="relative flex items-center justify-center py-6">
                {/* Circular progress */}
                <svg viewBox="0 0 100 100" className="w-32 h-32 -rotate-90">
                  <circle cx="50" cy="50" r="44" fill="none" stroke={isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"} strokeWidth="5" />
                  <motion.circle
                    cx="50" cy="50" r="44" fill="none"
                    stroke="url(#timerGrad)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 44}`}
                    animate={{ strokeDashoffset: (1 - pct / 100) * 2 * Math.PI * 44 }}
                    transition={{ duration: 0.5 }}
                  />
                  <defs>
                    <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D1AB5C" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className={`font-sans font-black text-[32px] tabular-nums ${completed ? 'text-emerald-400' : isDark ? 'text-white' : 'text-gray-900'}`}>
                    {mins}:{String(secs).padStart(2, '0')}
                  </span>
                  {completed && <span className="font-sans text-[10px] font-bold text-emerald-400">🎉 ¡Completado!</span>}
                </div>
              </div>

              {/* Presets */}
              {!running && (
                <div className="flex gap-2 justify-center">
                  {PRESETS.map(p => (
                    <button
                      key={p.seconds}
                      onClick={() => selectPreset(p.seconds)}
                      className={`px-3.5 py-2 rounded-xl font-sans text-[11px] font-bold transition-all ${
                        duration === p.seconds
                          ? `bg-gradient-to-r ${p.color} text-white shadow-lg scale-105`
                          : isDark ? 'bg-white/5 text-white/40 hover:bg-white/10' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={reset}
                  className={`p-3 rounded-xl transition-colors ${isDark ? 'bg-white/5 text-white/40 hover:bg-white/10' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                >
                  <RotateCcw size={18} />
                </button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => { if (completed) reset(); else setRunning(!running); }}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                    running
                      ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                      : 'bg-gradient-to-br from-ndfm-gold to-amber-500 text-ndfm-dark shadow-gold'
                  }`}
                >
                  {running ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                </motion.button>
                <button
                  onClick={() => setOpen(false)}
                  className={`p-3 rounded-xl transition-colors ${isDark ? 'bg-white/5 text-white/40 hover:bg-white/10' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}