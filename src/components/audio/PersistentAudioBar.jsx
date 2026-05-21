import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Square, FastForward, ChevronDown, ChevronUp, Volume2 } from "lucide-react";
import { useAudioPlayer } from "@/context/AudioPlayerContext";

/* Stable visualizer — heights computed once, not on every render */
const BAR_HEIGHTS = [
  [3, 10, 4, 12, 3],
  [3, 8, 5, 11, 3],
  [3, 12, 3, 9, 3],
  [3, 9, 6, 10, 3],
];

function AudioVisualizer() {
  return (
    <div className="flex items-end gap-[2px] h-3">
      {BAR_HEIGHTS.map((heights, i) => (
        <motion.div
          key={i}
          className="w-[2px] bg-ndfm-gold rounded-full"
          animate={{ height: heights }}
          transition={{ duration: 0.8 + i * 0.1, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

export default function PersistentAudioBar() {
  const { currentSermon, playing, paused, rate, voiceName, minimized, togglePlayPause, stop, cycleRate, setMinimized } = useAudioPlayer();

  if (!currentSermon) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        className="fixed z-[55] left-0 right-0"
        style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 4px)' }}
      >
        <div className="mx-2 sm:mx-4 lg:mx-auto lg:max-w-[600px] bg-[rgba(15,13,11,0.95)] backdrop-blur-xl border border-ndfm-gold/25 rounded-2xl shadow-[0_-4px_30px_rgba(0,0,0,0.6)] overflow-hidden">
          {/* Compact bar */}
          <div className="flex items-center gap-3 px-4 py-3">
            {/* Play/Pause */}
            <button onClick={togglePlayPause} className="w-10 h-10 rounded-full bg-ndfm-gold text-ndfm-dark flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-gold">
              {playing && !paused ? <Pause size={16} className="fill-current" /> : <Play size={16} className="fill-current ml-0.5" />}
            </button>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-sans text-[12px] font-bold text-white truncate">{currentSermon.title}</p>
              <div className="flex items-center gap-2">
                <p className="font-sans text-[10px] text-ndfm-gold truncate">{currentSermon.speaker}</p>
                {playing && !paused && <AudioVisualizer />}
              </div>
            </div>

            {/* Controls */}
            <button onClick={cycleRate} className="text-ndfm-gold font-sans font-bold text-[11px] flex items-center gap-0.5 shrink-0">
              <FastForward size={12} /> {rate}x
            </button>
            <button onClick={stop} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 hover:bg-white/20 transition-colors">
              <Square size={12} className="text-ndfm-gold" />
            </button>
          </div>

          {/* Voice info */}
          {voiceName && (
            <div className="px-4 pb-2 -mt-1">
              <p className="font-sans text-[9px] text-white/25 flex items-center gap-1">
                <Volume2 size={8} /> Voz: {voiceName}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}