import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, ChevronRight, X } from "lucide-react";

const STORAGE_KEY = "ndfm_bible_last_read";

export function saveLastRead(bookId, bookName, chapter, version) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    bookId, bookName, chapter, version,
    timestamp: Date.now()
  }));
}

export default function BibleContinueReading({ currentBookId, currentChapter, onNavigate, isDark, bgCard }) {
  const [lastRead, setLastRead] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Only show if it's different from current position
      if (parsed.bookId !== currentBookId || parsed.chapter !== currentChapter) {
        setLastRead(parsed);
      }
    }
  }, [currentBookId, currentChapter]);

  if (!lastRead || dismissed) return null;

  const timeAgo = (() => {
    const mins = Math.floor((Date.now() - lastRead.timestamp) / 60000);
    if (mins < 60) return `hace ${mins} min`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `hace ${hrs}h`;
    const days = Math.floor(hrs / 24);
    return `hace ${days}d`;
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${bgCard} rounded-2xl border p-4 mb-5 flex items-center gap-3`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDark ? 'bg-ndfm-gold/15' : 'bg-amber-100'}`}>
        <BookOpen size={18} className="text-ndfm-gold" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-sans text-[10px] font-bold uppercase tracking-[1.5px] ${isDark ? 'text-white/40' : 'text-gray-400'}`}>Continuar leyendo</p>
        <p className={`font-serif font-bold text-[14px] truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {lastRead.bookName} {lastRead.chapter}
        </p>
        <p className={`font-sans text-[10px] ${isDark ? 'text-white/35' : 'text-gray-400'}`}>{timeAgo}</p>
      </div>
      <button
        onClick={() => onNavigate(lastRead.bookId, lastRead.chapter, lastRead.version)}
        className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-xl font-sans font-bold text-[11px] hover:bg-ndfm-gold-light transition-colors shrink-0 flex items-center gap-1"
      >
        Ir <ChevronRight size={12} />
      </button>
      <button onClick={() => setDismissed(true)} className={`p-1 ${isDark ? 'text-white/25 hover:text-white/50' : 'text-gray-300 hover:text-gray-500'}`}>
        <X size={14} />
      </button>
    </motion.div>
  );
}