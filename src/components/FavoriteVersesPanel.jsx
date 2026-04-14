import React, { useState } from "react";
import { Bookmark, Search, X } from "lucide-react";

export default function FavoriteVersesPanel({ savedVerses, toggleSaveVerse, isDark, bgCard, setBook, setChapter, setVersion, setActiveSidebarTab, BOOKS }) {
  const [searchQ, setSearchQ] = useState("");

  const filtered = savedVerses.filter(sv => {
    if (!searchQ.trim()) return true;
    const q = searchQ.toLowerCase();
    return (sv.bookName || "").toLowerCase().includes(q) ||
      (sv.text || "").toLowerCase().includes(q) ||
      `${sv.chapter}:${sv.verseNum}`.includes(q);
  });

  return (
    <div className={`${bgCard} rounded-3xl p-6 shadow-sm border transition-colors max-h-[60vh] overflow-y-auto custom-scrollbar`}>
      <h3 className="font-serif font-bold text-[18px] mb-3 flex items-center gap-2">
        <Bookmark size={18} className="text-ndfm-gold" /> Mis Versos Favoritos
      </h3>
      
      {savedVerses.length > 0 && (
        <div className="relative mb-4">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="Buscar en favoritos..."
            className={`w-full pl-9 pr-4 py-2 rounded-xl text-[12px] font-sans border outline-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-ndfm-gold placeholder:text-white/25' : 'bg-gray-50 border-gray-200 text-gray-700 focus:border-amber-500'}`}
          />
          {searchQ && (
            <button onClick={() => setSearchQ("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
              <X size={12} />
            </button>
          )}
        </div>
      )}

      {savedVerses.length === 0 ? (
        <p className="text-[13px] text-gray-500 font-sans">No tienes versículos guardados.</p>
      ) : filtered.length === 0 ? (
        <p className="text-[12px] text-gray-500 font-sans text-center py-4">No se encontraron resultados para "{searchQ}"</p>
      ) : (
        <div className="space-y-3">
          <p className="font-sans text-[10px] text-white/30">{filtered.length} de {savedVerses.length} versos</p>
          {filtered.map(sv => (
            <div key={sv.id} className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex justify-between items-start mb-2">
                <span className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider">{sv.bookName} {sv.chapter}:{sv.verseNum}</span>
                <button onClick={() => toggleSaveVerse({ verse: sv.verseNum })} className="text-red-400 hover:text-red-500"><X size={14} /></button>
              </div>
              <p className={`font-serif text-[14px] ${isDark ? 'text-white/80' : 'text-gray-700'}`}>"{sv.text}"</p>
              <button onClick={() => {
                const b = BOOKS.find(x => x.id === sv.bookId);
                if (b) { setBook(b); setChapter(sv.chapter); setVersion(sv.version); setActiveSidebarTab("read"); }
              }} className="mt-3 font-sans text-[11px] text-ndfm-gold font-bold hover:underline">Leer capítulo →</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}