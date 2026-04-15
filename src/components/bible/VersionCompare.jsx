import { useState, useEffect } from "react";
import { X, Loader2, ArrowLeftRight } from "lucide-react";

const VERSIONS = [
  { id: "RV1960", name: "RV1960" },
  { id: "NVI", name: "NVI" },
  { id: "LBLA", name: "LBLA" },
  { id: "PDT", name: "PDT" },
  { id: "KJV", name: "KJV" },
  { id: "NIV", name: "NIV" },
  { id: "ESV", name: "ESV" },
  { id: "NLT", name: "NLT" },
];

export default function VersionCompare({ bookId, chapter, verseNum, bookName, onClose }) {
  const [versions, setVersions] = useState(["RV1960", "NVI"]);
  const [texts, setTexts] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchVerse = async (ver) => {
    try {
      const res = await fetch(`https://bolls.life/get-text/${ver}/${bookId}/${chapter}/`);
      if (res.ok) {
        const data = await res.json();
        const found = data.find(v => String(v.verse) === String(verseNum));
        if (found) {
          let txt = found.text.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '').replace(/<[^>]+>/g, '').trim();
          return txt;
        }
      }
    } catch {}
    return "No disponible";
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all(versions.map(v => fetchVerse(v))).then(results => {
      if (cancelled) return;
      const map = {};
      versions.forEach((v, i) => { map[v] = results[i]; });
      setTexts(map);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [versions, bookId, chapter, verseNum]);

  const addVersion = (v) => {
    if (!versions.includes(v) && versions.length < 4) setVersions([...versions, v]);
  };
  const removeVersion = (v) => {
    if (versions.length > 1) setVersions(versions.filter(x => x !== v));
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[700px] max-h-[85vh] overflow-hidden flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ArrowLeftRight size={16} className="text-ndfm-gold" />
              <h3 className="font-serif font-bold text-white text-[18px]">Comparar Versiones</h3>
            </div>
            <p className="font-sans text-[12px] text-ndfm-gold">{bookName} {chapter}:{verseNum}</p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white p-2"><X size={18} /></button>
        </div>

        {/* Version Selector */}
        <div className="px-6 py-4 flex flex-wrap gap-2 border-b border-white/5">
          {VERSIONS.map(v => {
            const active = versions.includes(v.id);
            return (
              <button key={v.id} onClick={() => active ? removeVersion(v.id) : addVersion(v.id)}
                className={`px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold transition-all ${active ? 'bg-ndfm-gold text-ndfm-dark' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                {v.name}
              </button>
            );
          })}
          <span className="font-sans text-[10px] text-white/30 self-center ml-2">Máx. 4</span>
        </div>

        {/* Comparison */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin text-ndfm-gold" size={28} /></div>
          ) : (
            versions.map(v => (
              <div key={v} className="bg-black/20 border border-white/8 rounded-2xl p-5">
                <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider block mb-2">{v}</span>
                <p className="font-serif text-[16px] text-white/85 leading-relaxed">{texts[v] || "Cargando..."}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}