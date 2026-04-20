import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const REACTIONS = [
  { emoji: "🔥", label: "Fuego" },
  { emoji: "🙏", label: "Amén" },
  { emoji: "❤️", label: "Amor" },
  { emoji: "👑", label: "Rey" },
  { emoji: "💪", label: "Poder" },
];

export default function SermonLiveReactions() {
  const [floats, setFloats] = useState([]);
  const [counts, setCounts] = useState({});
  const idRef = useRef(0);

  const handleReact = (emoji) => {
    // Add floating animation
    const id = ++idRef.current;
    setFloats(prev => [...prev, { id, emoji, x: Math.random() * 60 - 30 }]);
    setTimeout(() => setFloats(prev => prev.filter(f => f.id !== id)), 1500);

    // Increment count
    setCounts(prev => ({ ...prev, [emoji]: (prev[emoji] || 0) + 1 }));
  };

  return (
    <div className="relative">
      {/* Floating emojis */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-40 h-32 pointer-events-none overflow-hidden">
        <AnimatePresence>
          {floats.map(f => (
            <motion.span
              key={f.id}
              initial={{ opacity: 1, y: 0, x: f.x, scale: 1 }}
              animate={{ opacity: 0, y: -100, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute bottom-0 left-1/2 text-2xl"
            >
              {f.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Reaction bar */}
      <div className="flex items-center justify-center gap-2 bg-ndfm-surface/80 backdrop-blur-xl border border-white/10 rounded-full px-4 py-2 shadow-lg">
        {REACTIONS.map(r => (
          <button
            key={r.emoji}
            onClick={() => handleReact(r.emoji)}
            className="relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl hover:bg-white/10 active:scale-90 transition-all"
            title={r.label}
          >
            <span className="text-xl">{r.emoji}</span>
            {counts[r.emoji] > 0 && (
              <span className="font-sans text-[8px] font-bold text-ndfm-gold">{counts[r.emoji]}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}