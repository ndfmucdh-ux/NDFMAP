import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, BookOpen, Mic, Play, FileText, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { debounce } from "lodash";

const CATEGORIES = [
  { key: "all", label: "Todo" },
  { key: "sermones", label: "Sermones" },
  { key: "devocionales", label: "Devocionales" },
];

function ResultCard({ item, type, onClick }) {
  const isSermon = type === "sermon";
  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/[0.04] transition-colors group"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isSermon ? "bg-ndfm-gold/10" : "bg-purple-500/10"}`}>
        {isSermon ? <Play size={16} className="text-ndfm-gold" /> : <FileText size={16} className="text-purple-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-sans font-semibold text-white text-[13px] truncate group-hover:text-ndfm-gold transition-colors">
          {item.title}
        </p>
        <p className="font-sans text-[10px] text-white/35 truncate mt-0.5">
          {isSermon ? (item.speaker || item.series || "Sermón") : (item.categoria || "Devocional")}
          {isSermon && item.date ? ` · ${item.date}` : ""}
        </p>
      </div>
      <span className={`font-sans text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${isSermon ? "bg-ndfm-gold/10 text-ndfm-gold" : "bg-purple-500/10 text-purple-400"}`}>
        {isSermon ? "Sermón" : "Devocional"}
      </span>
    </button>
  );
}

export default function SmartSearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Close on click outside
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const performSearch = useCallback(
    debounce(async (q, cat) => {
      if (!q || q.length < 2) { setResults([]); setLoading(false); return; }
      setLoading(true);
      const lower = q.toLowerCase();

      const promises = [];
      if (cat === "all" || cat === "sermones") {
        promises.push(
          base44.entities.Sermon.list("-created_date", 200)
            .then(list => list.filter(s =>
              (s.title || "").toLowerCase().includes(lower) ||
              (s.speaker || "").toLowerCase().includes(lower) ||
              (s.series || "").toLowerCase().includes(lower) ||
              (s.category || "").toLowerCase().includes(lower)
            ).slice(0, 8).map(s => ({ ...s, _type: "sermon" })))
            .catch(() => [])
        );
      }
      if (cat === "all" || cat === "devocionales") {
        promises.push(
          base44.entities.Devocional.list("-created_date", 200)
            .then(list => list.filter(d =>
              (d.title || "").toLowerCase().includes(lower) ||
              (d.reflexion || "").toLowerCase().includes(lower) ||
              (d.categoria || "").toLowerCase().includes(lower) ||
              (d.versiculo || "").toLowerCase().includes(lower)
            ).slice(0, 8).map(d => ({ ...d, _type: "devocional" })))
            .catch(() => [])
        );
      }

      const all = (await Promise.all(promises)).flat();
      setResults(all.slice(0, 10));
      setLoading(false);
    }, 350),
    []
  );

  useEffect(() => {
    performSearch(query, category);
  }, [query, category]);

  const handleClick = (item) => {
    setFocused(false);
    setQuery("");
    if (item._type === "sermon") {
      navigate(`/sermon?id=${item.id}`);
    } else {
      navigate("/devocionales");
    }
    window.scrollTo({ top: 0 });
  };

  const showResults = focused && query.length >= 2;

  return (
    <section className="py-6 lg:py-10 px-4 lg:px-20 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="text-center mb-5">
        <span className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase">BUSCA EN NDFM</span>
        <h2 className="font-serif font-bold text-white text-[22px] lg:text-[28px] mt-1">
          Encuentra Sermones y Devocionales
        </h2>
        <p className="font-sans text-white/40 text-[12px] mt-1 max-w-md mx-auto">
          Busca por título, predicador, tema o versículo
        </p>
      </div>

      {/* Search Container */}
      <div ref={containerRef} className="relative max-w-xl mx-auto">
        {/* Category Pills */}
        <div className="flex justify-center gap-2 mb-3">
          {CATEGORIES.map(c => (
            <button
              key={c.key}
              onClick={() => setCategory(c.key)}
              className={`font-sans text-[11px] font-bold px-4 py-1.5 rounded-full transition-all ${
                category === c.key
                  ? "bg-ndfm-gold text-ndfm-dark shadow-gold"
                  : "bg-white/5 text-white/50 hover:text-white/80 border border-white/10"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className={`relative flex items-center bg-white/[0.04] border rounded-2xl px-4 py-3 transition-all ${
          focused ? "border-ndfm-gold/40 shadow-gold/10 shadow-lg" : "border-white/10"
        }`}>
          <Search size={18} className="text-white/30 shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            placeholder='Ej: "Identidad en Cristo", "Romanos 8"...'
            className="flex-1 bg-transparent text-white font-sans text-[14px] placeholder:text-white/25 outline-none"
          />
          {loading && <Loader2 size={16} className="text-ndfm-gold animate-spin mr-2" />}
          {query && (
            <button onClick={() => { setQuery(""); setResults([]); }} className="text-white/30 hover:text-white/60">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Results Dropdown */}
        {showResults && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-ndfm-surface/95 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 max-h-[360px] overflow-y-auto"
            style={{ WebkitBackdropFilter: "blur(20px)" }}
          >
            {results.length === 0 && !loading && (
              <div className="py-8 text-center">
                <Search size={24} className="text-white/10 mx-auto mb-2" />
                <p className="font-sans text-[12px] text-white/30">No se encontraron resultados para "{query}"</p>
              </div>
            )}
            {results.map((item, i) => (
              <ResultCard
                key={`${item._type}-${item.id}-${i}`}
                item={item}
                type={item._type}
                onClick={() => handleClick(item)}
              />
            ))}
            {results.length > 0 && (
              <div className="px-4 py-2.5 border-t border-white/5">
                <p className="font-sans text-[10px] text-white/25 text-center">
                  {results.length} resultado{results.length !== 1 ? "s" : ""} · Usa filtros para refinar
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}