import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, X, ChevronLeft, ChevronRight, Moon, BookOpen } from "lucide-react";

export default function BibleImmersiveMode({ verses, bookName, chapter, totalChapters, onChapterChange, isDark }) {
  const [active, setActive] = useState(false);
  const scrollRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [showNav, setShowNav] = useState(false);

  useEffect(() => {
    if (!active) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [active]);

  // Navigate chapters without leaving immersive mode
  const goChapter = useCallback((ch) => {
    onChapterChange(ch);
    setScrollPct(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [onChapterChange]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const pct = el.scrollHeight - el.clientHeight;
    setScrollPct(pct > 0 ? Math.round((el.scrollTop / pct) * 100) : 0);
  };

  if (!active) {
    return (
      <button
        onClick={() => setActive(true)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
          isDark ? 'bg-gradient-to-r from-indigo-500/15 to-violet-500/10 border-indigo-400/30 text-indigo-300 hover:border-indigo-400/50' : 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100'
        }`}
      >
        <Maximize2 size={14} />
        <span className="font-sans text-[11px] font-bold">Modo Inmersivo</span>
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[300] bg-[#0C0A08] flex flex-col"
      >
        {/* Top progress bar */}
        <div className="h-1 bg-white/5 w-full shrink-0">
          <motion.div
            className="h-full bg-gradient-to-r from-ndfm-gold via-amber-400 to-orange-400 rounded-r-full"
            animate={{ width: `${scrollPct}%` }}
            transition={{ duration: 0.15 }}
          />
        </div>

        {/* Minimal header */}
        <div className="flex items-center justify-between px-6 py-3 shrink-0">
          <div className="flex items-center gap-3">
            <Moon size={14} className="text-ndfm-gold/50" />
            <button onClick={() => setShowNav(!showNav)} className="font-serif text-[13px] text-white/40 italic hover:text-white/60 transition-colors flex items-center gap-1.5">
              {bookName} {chapter}
              <BookOpen size={12} className="text-ndfm-gold/40" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-sans text-[10px] font-bold text-white/25">{scrollPct}%</span>
            <button onClick={() => setActive(false)} className="p-2 rounded-full text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Quick chapter selector overlay */}
        {showNav && (
          <div className="shrink-0 px-6 pb-4 animate-[fadeIn_0.15s_ease-out]">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 max-h-[180px] overflow-y-auto" style={{ WebkitOverflowScrolling: "touch" }}>
              <p className="font-sans text-[9px] font-bold text-ndfm-gold/50 uppercase tracking-[2px] mb-2">Capítulo</p>
              <div className="grid grid-cols-8 gap-1.5">
                {Array.from({ length: totalChapters }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { goChapter(i + 1); setShowNav(false); }}
                    className={`aspect-square flex items-center justify-center rounded-lg font-sans font-bold text-[12px] transition-colors ${
                      chapter === i + 1 ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Reading area */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-6 md:px-16 lg:px-32 pb-24"
          style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}
        >
          <div className="max-w-[700px] mx-auto pt-8">
            <h2 className="font-serif font-black text-[42px] md:text-[56px] text-white/90 text-center mb-2 leading-none tracking-tight">
              {bookName}
            </h2>
            <p className="text-center font-sans text-[12px] font-bold text-ndfm-gold/60 uppercase tracking-[6px] mb-12">
              Capítulo {chapter}
            </p>

            <div className="space-y-5">
              {verses.map((v) => (
                <p key={v.verse} className="font-serif text-[20px] md:text-[22px] leading-[1.9] text-[#D4CFC5] tracking-wide">
                  <span className="font-sans text-[11px] font-bold text-ndfm-gold/40 mr-2 align-super">{v.verse}</span>
                  {v.text}
                </p>
              ))}
            </div>

            <div className="h-20" />
          </div>
        </div>

        {/* Bottom navigation — stays in immersive mode */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-t border-white/5" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}>
          <button
            disabled={chapter <= 1}
            onClick={() => goChapter(chapter - 1)}
            className="flex items-center gap-2 font-sans text-[12px] font-bold text-white/30 hover:text-ndfm-gold disabled:opacity-20 transition-colors"
          >
            <ChevronLeft size={16} /> Anterior
          </button>
          <button onClick={() => setShowNav(!showNav)} className="flex items-center gap-2">
            <div className="w-24 h-1 rounded-full bg-white/5 overflow-hidden">
              <div className="h-full bg-ndfm-gold/40 rounded-full" style={{ width: `${Math.round((chapter / totalChapters) * 100)}%` }} />
            </div>
            <span className="font-sans text-[9px] text-white/20">{chapter}/{totalChapters}</span>
          </button>
          <button
            disabled={chapter >= totalChapters}
            onClick={() => goChapter(chapter + 1)}
            className="flex items-center gap-2 font-sans text-[12px] font-bold text-white/30 hover:text-ndfm-gold disabled:opacity-20 transition-colors"
          >
            Siguiente <ChevronRight size={16} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}