import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";

const EMOJIS = ["🔥", "🙏", "❤️", "💡", "✝️"];

export default function BibleVerseReactions({ verseKey, isDark }) {
  const [reactions, setReactions] = useState({});
  const [myReaction, setMyReaction] = useState(null);
  const [showPicker, setShowPicker] = useState(false);

  // Load from localStorage for fast rendering
  useEffect(() => {
    const saved = localStorage.getItem(`ndfm_vr_${verseKey}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setReactions(parsed.counts || {});
      setMyReaction(parsed.mine || null);
    }
  }, [verseKey]);

  const persist = useCallback((counts, mine) => {
    localStorage.setItem(`ndfm_vr_${verseKey}`, JSON.stringify({ counts, mine }));
  }, [verseKey]);

  const react = (emoji) => {
    const newReactions = { ...reactions };

    // Remove previous reaction
    if (myReaction) {
      newReactions[myReaction] = Math.max(0, (newReactions[myReaction] || 1) - 1);
      if (newReactions[myReaction] === 0) delete newReactions[myReaction];
    }

    // Toggle same emoji = unreact
    if (myReaction === emoji) {
      setMyReaction(null);
      setReactions(newReactions);
      persist(newReactions, null);
    } else {
      newReactions[emoji] = (newReactions[emoji] || 0) + 1;
      setMyReaction(emoji);
      setReactions(newReactions);
      persist(newReactions, emoji);
    }
    setShowPicker(false);
  };

  const totalReactions = Object.values(reactions).reduce((a, b) => a + b, 0);
  const hasReactions = totalReactions > 0 || myReaction;

  return (
    <div className="flex items-center gap-1 mt-1">
      {/* Display existing reactions */}
      {Object.entries(reactions)
        .filter(([, count]) => count > 0)
        .sort(([, a], [, b]) => b - a)
        .map(([emoji, count]) => (
          <button
            key={emoji}
            onClick={() => react(emoji)}
            className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[11px] transition-all ${
              myReaction === emoji
                ? isDark ? 'bg-ndfm-gold/20 border border-ndfm-gold/40' : 'bg-amber-100 border border-amber-300'
                : isDark ? 'bg-white/5 border border-white/10 hover:bg-white/10' : 'bg-gray-100 border border-gray-200 hover:bg-gray-200'
            }`}
          >
            <span>{emoji}</span>
            <span className={`font-sans font-bold text-[9px] ${isDark ? 'text-white/60' : 'text-gray-500'}`}>{count}</span>
          </button>
        ))}

      {/* Add reaction button */}
      <div className="relative">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] transition-all ${
            isDark ? 'bg-white/5 hover:bg-white/10 text-white/30' : 'bg-gray-100 hover:bg-gray-200 text-gray-400'
          }`}
        >
          +
        </button>
        <AnimatePresence>
          {showPicker && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className={`absolute bottom-full left-0 mb-1 flex gap-0.5 p-1.5 rounded-full shadow-xl border z-50 ${
                isDark ? 'bg-[#2A261F] border-ndfm-gold/20' : 'bg-white border-gray-200'
              }`}
            >
              {EMOJIS.map(e => (
                <button
                  key={e}
                  onClick={() => react(e)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[14px] hover:scale-125 transition-transform ${
                    myReaction === e ? 'bg-ndfm-gold/20' : ''
                  }`}
                >
                  {e}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}