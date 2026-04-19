import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Tag, ChevronDown, Trash2, Heart, BookOpen, Star, Flame, Shield } from "lucide-react";

const CATEGORIES = [
  { id: "all", label: "Todos", icon: Bookmark, color: "text-ndfm-gold" },
  { id: "promesas", label: "Promesas", icon: Star, color: "text-amber-400" },
  { id: "oracion", label: "Oración", icon: Heart, color: "text-rose-400" },
  { id: "fortaleza", label: "Fortaleza", icon: Shield, color: "text-blue-400" },
  { id: "fuego", label: "Fuego", icon: Flame, color: "text-orange-400" },
  { id: "estudio", label: "Estudio", icon: BookOpen, color: "text-emerald-400" },
];

const STORAGE_KEY = "ndfm_verse_categories";

function getCategories() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
}

function setCategoryForVerse(verseId, category) {
  const data = getCategories();
  if (category) {
    data[verseId] = category;
  } else {
    delete data[verseId];
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export default function BibleBookmarkCategories({ savedVerses, isDark, bgCard, onNavigate, onRemove }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [catMap, setCatMap] = useState(getCategories);
  const [editingId, setEditingId] = useState(null);

  const filtered = useMemo(() => {
    if (activeCategory === "all") return savedVerses;
    return savedVerses.filter(v => catMap[v.id] === activeCategory);
  }, [savedVerses, activeCategory, catMap]);

  const handleSetCategory = (verseId, cat) => {
    setCategoryForVerse(verseId, cat);
    setCatMap(getCategories());
    setEditingId(null);
  };

  if (!savedVerses.length) {
    return (
      <div className={`rounded-3xl p-6 border ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-violet-500/15' : 'bg-white border-violet-200/40'}`}>
        <div className="flex items-center gap-2 mb-3">
          <Tag size={16} className="text-violet-400" />
          <h3 className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Colección de Favoritos</h3>
        </div>
        <p className={`font-sans text-[12px] ${isDark ? 'text-white/35' : 'text-gray-400'}`}>
          Guarda versículos con el ícono de marcador mientras lees para organizarlos aquí.
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-3xl border overflow-hidden ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-violet-500/15 shadow-[0_0_20px_rgba(139,92,246,0.06)]' : 'bg-white border-violet-200/40 shadow-lg'}`}>
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <Tag size={16} className="text-violet-400" />
          <h3 className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Colección</h3>
          <span className={`ml-auto font-sans text-[10px] font-bold ${isDark ? 'text-white/30' : 'text-gray-400'}`}>{savedVerses.length} versículos</span>
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const count = cat.id === "all" ? savedVerses.length : savedVerses.filter(v => catMap[v.id] === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-sans text-[10px] font-bold transition-all border ${
                  activeCategory === cat.id
                    ? `bg-gradient-to-r ${cat.id === 'all' ? 'from-ndfm-gold to-amber-500 text-ndfm-dark border-ndfm-gold/50 shadow-gold' : cat.id === 'promesas' ? 'from-amber-500/25 to-yellow-500/15 border-amber-400/40 text-amber-400' : cat.id === 'oracion' ? 'from-rose-500/25 to-pink-500/15 border-rose-400/40 text-rose-400' : cat.id === 'fortaleza' ? 'from-blue-500/25 to-indigo-500/15 border-blue-400/40 text-blue-400' : cat.id === 'fuego' ? 'from-orange-500/25 to-red-500/15 border-orange-400/40 text-orange-400' : 'from-emerald-500/25 to-teal-500/15 border-emerald-400/40 text-emerald-400'} shadow-md`
                    : `${cat.color} opacity-50 hover:opacity-100 ${isDark ? 'bg-white/5 border-white/8' : 'bg-gray-100 border-gray-200'}`
                }`}
              >
                <Icon size={10} />
                {cat.label}
                {count > 0 && <span className="opacity-60">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Verses list */}
      <div className="max-h-[45vh] overflow-y-auto px-5 pb-5 space-y-2">
        {filtered.length === 0 && (
          <p className={`text-center font-sans text-[11px] py-6 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
            Sin versículos en esta categoría
          </p>
        )}
        {filtered.map((v, i) => {
          const cat = CATEGORIES.find(c => c.id === catMap[v.id]);
          return (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`p-3 rounded-xl border transition-colors ${
                isDark ? 'bg-white/[0.02] border-white/6 hover:border-ndfm-gold/15' : 'bg-gray-50/50 border-gray-100 hover:border-amber-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <button
                  onClick={() => onNavigate && onNavigate(v)}
                  className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider hover:underline"
                >
                  {v.bookName} {v.chapter}:{v.verseNum}
                </button>
                <div className="flex items-center gap-1">
                  {/* Category tag */}
                  <div className="relative">
                    <button
                      onClick={() => setEditingId(editingId === v.id ? null : v.id)}
                      className={`p-1 rounded-full transition-colors ${cat ? cat.color : isDark ? 'text-white/20' : 'text-gray-300'} hover:bg-white/10`}
                      title="Categorizar"
                    >
                      <Tag size={12} />
                    </button>
                    <AnimatePresence>
                      {editingId === v.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className={`absolute right-0 top-full mt-1 z-50 flex gap-1 p-2 rounded-xl shadow-xl border ${
                            isDark ? 'bg-[#1C1916] border-white/15' : 'bg-white border-gray-200'
                          }`}
                        >
                          {CATEGORIES.filter(c => c.id !== "all").map(c => {
                            const CIcon = c.icon;
                            return (
                              <button
                                key={c.id}
                                onClick={() => handleSetCategory(v.id, catMap[v.id] === c.id ? null : c.id)}
                                className={`p-1.5 rounded-lg transition-all ${
                                  catMap[v.id] === c.id ? 'bg-ndfm-gold/20 scale-110' : 'hover:bg-white/10'
                                } ${c.color}`}
                                title={c.label}
                              >
                                <CIcon size={14} />
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  {onRemove && (
                    <button onClick={() => onRemove(v)} className={`p-1 rounded-full ${isDark ? 'text-white/15 hover:text-red-400' : 'text-gray-300 hover:text-red-400'} transition-colors`}>
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              </div>
              <p className={`font-serif text-[12px] leading-relaxed line-clamp-2 ${isDark ? 'text-white/55' : 'text-gray-600'}`}>
                {v.text}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}