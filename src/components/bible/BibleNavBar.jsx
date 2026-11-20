import { useState, useRef, useEffect } from "react";
import { ChevronDown, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import BookPickerSheet from "./BookPickerSheet";

/**
 * Compact Bible navigation bar: Version | Book | Chapter  (dropdown selectors)
 * Sits right above the reading area, tightly coupled to the text.
 */
export default function BibleNavBar({
  version, versions, book, books, chapter,
  onVersionChange, onBookChange, onChapterChange,
  isDark
}) {
  const [openPanel, setOpenPanel] = useState(null); // "version" | "book" | "chapter" | null
  const containerRef = useRef(null);
  const { t, lang } = useLanguage();
  const [pickerOpen, setPickerOpen] = useState(false);

  // Close on outside click
  useEffect(() => {
    if (!openPanel) return;
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpenPanel(null);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [openPanel]);

  const toggle = (panel) => setOpenPanel(openPanel === panel ? null : panel);

  const bg = isDark ? "bg-[#1E1B18]" : "bg-[#F5F0E6]";
  const border = isDark ? "border-white/10" : "border-[#E0D6C2]";
  const text = isDark ? "text-white" : "text-[#2E2A25]";
  const muted = isDark ? "text-white/50" : "text-gray-500";
  const panelBg = isDark ? "bg-[#1C1916]" : "bg-white";
  const hoverBg = isDark ? "hover:bg-white/8" : "hover:bg-gray-100";
  const activeBg = isDark ? "bg-ndfm-gold/15 text-ndfm-gold" : "bg-ndfm-gold/20 text-ndfm-gold-deep";

  return (
    <div ref={containerRef} className="relative z-30 mb-4">
      {/* Selector Row */}
      <div className={`flex items-center gap-2 rounded-2xl p-1.5 ${bg} border ${border}`}>
        {/* Version Pill */}
        <button onClick={() => toggle("version")} aria-label={`${t('bible.version')}: ${version}`} aria-expanded={openPanel === "version"}
          className={`flex items-center gap-1.5 min-h-11 px-3 py-2.5 rounded-xl font-sans font-bold text-[12px] transition-colors ${openPanel === "version" ? activeBg : `${text} ${hoverBg}`}`}>
          <span className="w-7 h-7 rounded-lg bg-ndfm-gold text-ndfm-dark flex items-center justify-center font-black text-[9px] shrink-0">{version.slice(0, 3)}</span>
          <ChevronDown size={13} className={`${muted} transition-transform ${openPanel === "version" ? "rotate-180" : ""}`} />
        </button>

        {/* Divider */}
        <div className={`w-px h-6 ${isDark ? "bg-white/10" : "bg-gray-200"}`} />

        {/* Book */}
        <button onClick={() => { setOpenPanel(null); setPickerOpen(true); }} aria-label={`${t('bible.book')}: ${book.name}`} aria-haspopup="dialog"
          className={`flex-1 flex items-center justify-between gap-1 min-h-11 px-3 py-2.5 rounded-xl font-serif font-bold text-[14px] transition-colors min-w-0 ${text} ${hoverBg}`}>
          <span className="truncate py-0.5 leading-[1.4]">{book.name}</span>
          <ChevronDown size={13} className={`${muted} shrink-0 transition-transform ${openPanel === "book" ? "rotate-180" : ""}`} />
        </button>

        {/* Divider */}
        <div className={`w-px h-6 ${isDark ? "bg-white/10" : "bg-gray-200"}`} />

        {/* Chapter */}
        <button onClick={() => toggle("chapter")} aria-label={`${t('bible.chapter')}: ${chapter}`} aria-expanded={openPanel === "chapter"}
          className={`flex items-center gap-1 min-h-11 px-3 py-2.5 rounded-xl font-sans font-bold text-[14px] transition-colors ${openPanel === "chapter" ? activeBg : `${text} ${hoverBg}`}`}>
          {chapter}
          <ChevronDown size={13} className={`${muted} transition-transform ${openPanel === "chapter" ? "rotate-180" : ""}`} />
        </button>
      </div>

      <BookPickerSheet open={pickerOpen} onClose={() => setPickerOpen(false)} books={books} book={book} chapter={chapter} lang={lang}
        onPick={(b, ch) => { onBookChange(b); onChapterChange(ch); }} />

      {/* Dropdown Panels */}
      {openPanel && (
        <div className={`absolute left-0 right-0 top-full mt-2 ${panelBg} border ${border} rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.4)] overflow-hidden z-40`}
          style={{ maxHeight: "55vh" }}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
            <span className={`font-sans text-[11px] font-bold uppercase tracking-wider ${muted}`}>
              {openPanel === "version" ? t('bible.version') : openPanel === "book" ? t('bible.book') : t('bible.chapter')}
            </span>
            <button onClick={() => setOpenPanel(null)} aria-label={t('common.close')} className={`${muted} min-h-11 min-w-11 flex items-center justify-center`}><X size={14} /></button>
          </div>

          <div className="overflow-y-auto" style={{ maxHeight: "calc(55vh - 48px)", WebkitOverflowScrolling: "touch" }}>
            {openPanel === "version" && (
              <div className="p-2 space-y-0.5">
                {versions.map(v => (
                  <button key={v.id} onClick={() => { onVersionChange(v.id); setOpenPanel(null); }}
                    className={`w-full text-left px-3 py-3 rounded-xl font-sans text-[13px] transition-colors ${version === v.id ? "bg-ndfm-gold text-ndfm-dark font-bold" : `${text} ${hoverBg}`}`}>
                    <span className="font-bold">{v.id}</span>
                    <span className={`ml-2 ${version === v.id ? "text-ndfm-dark/70" : muted}`}>{v.name}</span>
                  </button>
                ))}
              </div>
            )}

            {openPanel === "book" && (
              <div className="p-2 space-y-0.5">
                {books.map(b => (
                  <button key={b.id} onClick={() => { onBookChange(b); setOpenPanel(null); }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl font-serif text-[14px] transition-colors ${book.id === b.id ? "bg-ndfm-gold text-ndfm-dark font-bold" : `${text} ${hoverBg}`}`}>
                    {b.name}
                    <span className={`ml-2 font-sans text-[11px] ${book.id === b.id ? "text-ndfm-dark/60" : muted}`}>{b.chapters} {t('bible.chapterShort')}</span>
                  </button>
                ))}
              </div>
            )}

            {openPanel === "chapter" && (
              <div className="p-3 grid grid-cols-6 gap-1.5">
                {Array.from({ length: book.chapters }).map((_, i) => (
                  <button key={i} onClick={() => { onChapterChange(i + 1); setOpenPanel(null); }}
                    className={`aspect-square flex items-center justify-center rounded-xl font-sans font-bold text-[14px] transition-colors ${chapter === i + 1 ? "bg-ndfm-gold text-ndfm-dark shadow-md" : `${text} ${hoverBg} border ${border}`}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}