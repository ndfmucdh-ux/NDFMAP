import { useState } from "react";
import { X, BookOpen, Check, Search } from "lucide-react";
import { READING_VERSIONS } from "@/lib/bibleVersions";
import { useLanguage } from "@/context/LanguageContext";

/**
 * BibleVersionModal — Full-screen modal card with searchable Bible version list.
 * Shows full names grouped by language.
 */
export default function BibleVersionModal({ isOpen, onClose, currentVersion, onSelect }) {
  const [search, setSearch] = useState("");
  const { t } = useLanguage();

  if (!isOpen) return null;

  const q = search.toLowerCase();
  const filtered = READING_VERSIONS.filter(
    v => v.name.toLowerCase().includes(q) || v.id.toLowerCase().includes(q)
  );
  const spanish = filtered.filter(v => v.lang === "es");
  const english = filtered.filter(v => v.lang === "en");

  const handlePick = (v) => {
    onSelect(v.id);
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t('bible.versionModal.title')} className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-[480px] max-h-[80vh] bg-gradient-to-br from-[#1E1B17] to-[#141210] border border-ndfm-gold/20 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-6 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
                <BookOpen size={18} className="text-ndfm-gold" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-white text-[18px]">{t('bible.versionModal.title')}</h2>
                <p className="font-sans text-[10px] text-white/50">{t('bible.versionModal.subtitle')}</p>
              </div>
            </div>
            <button onClick={onClose} aria-label={t('bible.versionModal.closeAria')} className="w-11 h-11 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors">
              <X size={18} />
            </button>
          </div>
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('bible.versionModal.searchPlaceholder')}
              aria-label={t('bible.versionModal.searchPlaceholder')}
              className="w-full min-h-11 pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl font-sans text-[13px] text-white placeholder-white/25 outline-none focus:border-ndfm-gold/40 transition-colors"
            />
          </div>
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto px-4 pb-6" style={{ WebkitOverflowScrolling: "touch" }}>
          {spanish.length > 0 && (
            <>
              <p className="font-sans text-[9px] font-black text-ndfm-gold/50 uppercase tracking-[3px] px-2 py-2 sticky top-0 bg-[#1E1B17]/95 backdrop-blur-sm z-10">
                {t('bible.versionModal.spanish')}
              </p>
              <div className="space-y-1">
                {spanish.map(v => (
                  <VersionRow key={v.id} v={v} active={currentVersion === v.id} onPick={handlePick} />
                ))}
              </div>
            </>
          )}
          {english.length > 0 && (
            <>
              <p className="font-sans text-[9px] font-black text-sky-400/50 uppercase tracking-[3px] px-2 py-2 mt-4 sticky top-0 bg-[#1E1B17]/95 backdrop-blur-sm z-10">
                {t('bible.versionModal.english')}
              </p>
              <div className="space-y-1">
                {english.map(v => (
                  <VersionRow key={v.id} v={v} active={currentVersion === v.id} onPick={handlePick} accent="sky" />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function VersionRow({ v, active, onPick, accent = "gold" }) {
  const accentMap = {
    gold: { bg: "bg-ndfm-gold/10 border-ndfm-gold/30", text: "text-ndfm-gold", check: "text-ndfm-gold" },
    sky: { bg: "bg-sky-500/10 border-sky-400/30", text: "text-sky-300", check: "text-sky-400" },
  };
  const a = accentMap[accent];

  return (
    <button
      onClick={() => onPick(v)}
      aria-pressed={active}
      className={`w-full min-h-11 flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
        active ? `${a.bg} shadow-md` : "border-transparent hover:bg-white/[0.04] hover:border-white/[0.06]"
      }`}
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-sans font-black text-[10px] shrink-0 ${
        active ? `bg-ndfm-gold text-ndfm-dark` : "bg-white/5 text-white/40"
      }`}>
        {v.id.slice(0, 3)}
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className={`font-sans font-bold text-[13px] truncate ${active ? a.text : "text-white/80"}`}>{v.name}</p>
        <p className={`font-sans text-[10px] ${active ? "text-white/50" : "text-white/25"}`}>{v.id}</p>
      </div>
      {active && <Check size={18} className={a.check} />}
    </button>
  );
}