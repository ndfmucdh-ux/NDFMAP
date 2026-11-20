import { useState, useEffect, useRef } from "react";

/** Floating badge showing the verse currently at the reading line (about 30% from the top) while scrolling. */
export default function BibleScrollingVerseIndicator({ verses, verseRefs, isDark }) {
  const [currentVerse, setCurrentVerse] = useState(null);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef(null);
  const lastRef = useRef(null);

  useEffect(() => {
    if (!verses.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let found = null;
      for (const v of verses) {
        const el = verseRefs.current?.[v.verse];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= line) found = v.verse;
        if (r.top <= line && r.bottom >= line) { found = v.verse; break; }
        if (r.top > line) break;
      }
      if (found == null || String(found) === lastRef.current) return;
      lastRef.current = String(found);
      setCurrentVerse(found);
      setVisible(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setVisible(false), 1500);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    lastRef.current = null;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); clearTimeout(timeoutRef.current); };
  }, [verses, verseRefs]);

  if (!currentVerse) return null;

  return (
    <div className={`pointer-events-none fixed right-3 top-1/2 z-[60] -translate-y-1/2 transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}>
      <div className="rounded-2xl border border-calm-line bg-calm-paper/95 px-3 py-1.5 shadow-soft backdrop-blur">
        <span className="font-cinzel text-xl font-semibold leading-none text-calm-ink">{currentVerse}</span>
      </div>
    </div>
  );
}