import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Loader2, BookOpen } from "lucide-react";

const BOOKS = [
  { id: 1, name: "Génesis" }, { id: 2, name: "Éxodo" }, { id: 3, name: "Levítico" }, { id: 4, name: "Números" },
  { id: 5, name: "Deuteronomio" }, { id: 6, name: "Josué" }, { id: 7, name: "Jueces" }, { id: 8, name: "Rut" },
  { id: 9, name: "1 Samuel" }, { id: 10, name: "2 Samuel" }, { id: 11, name: "1 Reyes" }, { id: 12, name: "2 Reyes" },
  { id: 13, name: "1 Crónicas" }, { id: 14, name: "2 Crónicas" }, { id: 15, name: "Esdras" }, { id: 16, name: "Nehemías" },
  { id: 17, name: "Ester" }, { id: 18, name: "Job" }, { id: 19, name: "Salmos" }, { id: 20, name: "Proverbios" },
  { id: 21, name: "Eclesiastés" }, { id: 22, name: "Cantares" }, { id: 23, name: "Isaías" }, { id: 24, name: "Jeremías" },
  { id: 25, name: "Lamentaciones" }, { id: 26, name: "Ezequiel" }, { id: 27, name: "Daniel" }, { id: 28, name: "Oseas" },
  { id: 29, name: "Joel" }, { id: 30, name: "Amós" }, { id: 31, name: "Abdías" }, { id: 32, name: "Jonás" },
  { id: 33, name: "Miqueas" }, { id: 34, name: "Nahúm" }, { id: 35, name: "Habacuc" }, { id: 36, name: "Sofonías" },
  { id: 37, name: "Hageo" }, { id: 38, name: "Zacarías" }, { id: 39, name: "Malaquías" }, { id: 40, name: "Mateo" },
  { id: 41, name: "Marcos" }, { id: 42, name: "Lucas" }, { id: 43, name: "Juan" }, { id: 44, name: "Hechos" },
  { id: 45, name: "Romanos" }, { id: 46, name: "1 Corintios" }, { id: 47, name: "2 Corintios" }, { id: 48, name: "Gálatas" },
  { id: 49, name: "Efesios" }, { id: 50, name: "Filipenses" }, { id: 51, name: "Colosenses" },
  { id: 52, name: "1 Tesalonicenses" }, { id: 53, name: "2 Tesalonicenses" }, { id: 54, name: "1 Timoteo" },
  { id: 55, name: "2 Timoteo" }, { id: 56, name: "Tito" }, { id: 57, name: "Filemón" }, { id: 58, name: "Hebreos" },
  { id: 59, name: "Santiago" }, { id: 60, name: "1 Pedro" }, { id: 61, name: "2 Pedro" }, { id: 62, name: "1 Juan" },
  { id: 63, name: "2 Juan" }, { id: 64, name: "3 Juan" }, { id: 65, name: "Judas" }, { id: 66, name: "Apocalipsis" },
];

export default function BibleSearch({ version, onNavigate, isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const search = async () => {
    if (!query.trim() || query.trim().length < 3) return;
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setSearched(true);
    setResults([]);

    try {
      const res = await fetch(
        `https://bolls.life/search/${version}/${encodeURIComponent(query.trim())}/`,
        { signal: abortRef.current.signal }
      );
      if (res.ok) {
        const data = await res.json();
        const cleaned = (data || []).slice(0, 30).map(r => ({
          ...r,
          text: (r.text || "").replace(/<[^>]+>/g, ""),
          bookName: BOOKS.find(b => b.id === r.bookid)?.name || `Libro ${r.bookid}`
        }));
        setResults(cleaned);
      }
    } catch (e) {
      if (e.name !== "AbortError") console.error(e);
    }
    setLoading(false);
  };

  return (
    <>
      <button
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 200); }}
        className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-all ${
          isDark ? 'bg-white/[0.03] border-white/10 hover:border-ndfm-gold/30' : 'bg-gray-50 border-gray-200 hover:border-amber-300'
        }`}
      >
        <Search size={16} className="text-ndfm-gold" />
        <span className={`font-sans text-[13px] ${isDark ? 'text-white/40' : 'text-gray-400'}`}>Buscar en la Biblia...</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-start justify-center pt-[10vh]"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.97 }}
              onClick={e => e.stopPropagation()}
              className={`w-[95%] max-w-[550px] max-h-[75vh] flex flex-col rounded-3xl border shadow-2xl ${
                isDark ? 'bg-[#1A1714] border-ndfm-gold/20' : 'bg-white border-gray-200'
              }`}
            >
              {/* Search input */}
              <div className={`flex items-center gap-3 p-4 border-b ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
                <Search size={18} className="text-ndfm-gold shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && search()}
                  placeholder="Buscar palabra o frase..."
                  className={`flex-1 bg-transparent outline-none font-sans text-[15px] ${isDark ? 'text-white placeholder:text-white/30' : 'text-gray-900 placeholder:text-gray-400'}`}
                />
                {query && (
                  <button onClick={() => { setQuery(""); setResults([]); setSearched(false); }} className="text-white/30 hover:text-white/60">
                    <X size={16} />
                  </button>
                )}
                <button
                  onClick={search}
                  disabled={loading || query.trim().length < 3}
                  className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-xl font-sans font-bold text-[12px] disabled:opacity-40 hover:bg-ndfm-gold-light transition-colors"
                >
                  Buscar
                </button>
              </div>

              {/* Results */}
              <div className="flex-1 overflow-y-auto p-3">
                {loading && (
                  <div className="flex items-center justify-center py-12 gap-2">
                    <Loader2 size={20} className="animate-spin text-ndfm-gold" />
                    <span className="font-sans text-[12px] text-ndfm-gold/70">Buscando...</span>
                  </div>
                )}

                {!loading && searched && results.length === 0 && (
                  <div className="text-center py-12">
                    <p className={`font-sans text-[13px] ${isDark ? 'text-white/40' : 'text-gray-400'}`}>No se encontraron resultados para "{query}"</p>
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <div className="space-y-1.5">
                    <p className={`font-sans text-[10px] font-bold uppercase tracking-wider px-2 mb-2 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                      {results.length} resultado{results.length !== 1 ? "s" : ""}
                    </p>
                    {results.map((r, i) => (
                      <button
                        key={`${r.bookid}-${r.chapter}-${r.verse}-${i}`}
                        onClick={() => { onNavigate(r.bookid, r.chapter); setOpen(false); }}
                        className={`w-full text-left p-3 rounded-xl transition-colors ${
                          isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <BookOpen size={12} className="text-ndfm-gold" />
                          <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider">
                            {r.bookName} {r.chapter}:{r.verse}
                          </span>
                        </div>
                        <p className={`font-serif text-[13px] leading-relaxed line-clamp-2 ${isDark ? 'text-white/70' : 'text-gray-600'}`}>
                          {r.text}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {!searched && !loading && (
                  <div className="text-center py-12">
                    <Search size={32} className={`mx-auto mb-3 ${isDark ? 'text-white/15' : 'text-gray-200'}`} />
                    <p className={`font-sans text-[12px] ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Escribe al menos 3 caracteres y presiona Buscar</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}