import { useState, useEffect, useRef } from "react";

export default function BibleScrollingVerseIndicator({ verses, verseRefs, isDark }) {
  const [currentVerse, setCurrentVerse] = useState(null);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!verses.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the topmost visible verse
        const visibleEntries = entries.filter(e => e.isIntersecting);
        if (visibleEntries.length > 0) {
          // Get the entry closest to the top of the viewport
          const sorted = visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          const topVerse = sorted[0]?.target?.dataset?.verse;
          if (topVerse && topVerse !== currentVerse) {
            setCurrentVerse(topVerse);
            setVisible(true);
            clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => setVisible(false), 2000);
          }
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.1 }
    );

    // Observe all verse elements
    Object.entries(verseRefs.current || {}).forEach(([verseNum, el]) => {
      if (el) {
        el.dataset.verse = verseNum;
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [verses]);

  if (!currentVerse) return null;

  return (
    <div
      className={`fixed right-3 top-1/2 -translate-y-1/2 z-[60] transition-all duration-300 pointer-events-none ${visible ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}
    >
      <div className={`px-3 py-2 rounded-2xl shadow-xl backdrop-blur-xl border ${isDark ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold" : "bg-amber-100/90 border-amber-300/50 text-amber-800"}`}>
        <span className="font-sans text-[22px] font-black" style={{ textShadow: isDark ? "0 0 12px rgba(209,171,92,0.5)" : "none" }}>
          {currentVerse}
        </span>
      </div>
    </div>
  );
}