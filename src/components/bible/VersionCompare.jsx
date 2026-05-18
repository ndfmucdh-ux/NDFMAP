import { useState, useEffect } from "react";
import { X, Loader2, ArrowLeftRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { COMPARE_VERSIONS, BOOK_USFM } from "@/lib/bibleVersions";

const VERSIONS = COMPARE_VERSIONS.map(v => ({ id: v.id, name: v.id.startsWith("yv_") ? v.name : v.id, source: v.source, yvId: v.yvId }));

export default function VersionCompare({ bookId, chapter, verseNum, bookName, onClose }) {
  const [versions, setVersions] = useState(["RV1960", "NVI"]);
  const [texts, setTexts] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchVerse = async (ver) => {
    try {
      const versionConfig = VERSIONS.find(v => v.id === ver);
      
      // YouVersion source — use backend proxy
      if (versionConfig?.source === "youversion") {
        const usfm = BOOK_USFM[bookId];
        if (!usfm) return "Libro no disponible";
        const passageId = `${usfm}.${chapter}.${verseNum}`;
        const res = await base44.functions.invoke("youversionBible", {
          action: "getPassage",
          versionId: versionConfig.yvId,
          passageId,
        });
        return res.data?.content || "No disponible";
      }
      
      // Bolls.life source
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
        <div className="px-6 py-4 border-b border-white/5 space-y-3 max-h-[220px] overflow-y-auto">
          <div>
            <p className="font-sans text-[9px] text-ndfm-gold/60 uppercase tracking-widest font-bold mb-1.5">Bolls.life</p>
            <div className="flex flex-wrap gap-1.5">
              {VERSIONS.filter(v => v.source === "bolls").map(v => {
                const active = versions.includes(v.id);
                return (
                  <button key={v.id} onClick={() => active ? removeVersion(v.id) : addVersion(v.id)}
                    className={`px-2.5 py-1 rounded-lg font-sans text-[10px] font-bold transition-all ${active ? 'bg-ndfm-gold text-ndfm-dark' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="font-sans text-[9px] text-violet-400/60 uppercase tracking-widest font-bold mb-1.5">YouVersion</p>
            <div className="flex flex-wrap gap-1.5">
              {VERSIONS.filter(v => v.source === "youversion").map(v => {
                const active = versions.includes(v.id);
                return (
                  <button key={v.id} onClick={() => active ? removeVersion(v.id) : addVersion(v.id)}
                    className={`px-2.5 py-1 rounded-lg font-sans text-[10px] font-bold transition-all ${active ? 'bg-violet-500 text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>
          <span className="font-sans text-[10px] text-white/30 block">Máx. 4 versiones simultáneas</span>
        </div>

        {/* Comparison */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin text-ndfm-gold" size={28} /></div>
          ) : (
            versions.map(v => {
              const vc = VERSIONS.find(x => x.id === v);
              const isYV = vc?.source === "youversion";
              return (
                <div key={v} className="bg-black/20 border border-white/8 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider">{vc?.name || v}</span>
                    {isYV && <span className="font-sans text-[8px] font-bold text-violet-400 bg-violet-500/15 px-1.5 py-0.5 rounded">YouVersion</span>}
                  </div>
                  <p className="font-serif text-[16px] text-white/85 leading-relaxed">{texts[v] || "Cargando..."}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}