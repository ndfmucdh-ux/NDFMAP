import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Plus, Loader2, ChevronDown, X, Search, FolderPlus, Trash2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

const DEFAULT_TOPICS = [
  { id: "amor", label: "Amor", emoji: "❤️", color: "from-rose-500/20 to-pink-500/10", border: "border-rose-400/25", text: "text-rose-400", query: "amor del Padre, amor al prójimo" },
  { id: "fe", label: "Fe", emoji: "✝️", color: "from-amber-500/20 to-yellow-500/10", border: "border-amber-400/25", text: "text-amber-400", query: "fe, creer, confianza en el Padre" },
  { id: "temor", label: "No Temas", emoji: "🛡️", color: "from-sky-500/20 to-blue-500/10", border: "border-sky-400/25", text: "text-sky-400", query: "no temas, no tengas miedo, valentía" },
  { id: "valentia", label: "Valentía", emoji: "🦁", color: "from-orange-500/20 to-red-500/10", border: "border-orange-400/25", text: "text-orange-400", query: "esfuérzate, sé valiente, fortaleza" },
  { id: "esperanza", label: "Esperanza", emoji: "🌅", color: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-400/25", text: "text-emerald-400", query: "esperanza, futuro, promesas del Padre" },
  { id: "sanidad", label: "Sanidad", emoji: "💊", color: "from-violet-500/20 to-purple-500/10", border: "border-violet-400/25", text: "text-violet-400", query: "sanidad, curación, restauración" },
  { id: "paz", label: "Paz", emoji: "🕊️", color: "from-cyan-500/20 to-teal-500/10", border: "border-cyan-400/25", text: "text-cyan-400", query: "paz, tranquilidad, reposo" },
  { id: "perdon", label: "Perdón", emoji: "🤝", color: "from-indigo-500/20 to-blue-500/10", border: "border-indigo-400/25", text: "text-indigo-400", query: "perdón, misericordia, gracia" },
  { id: "prosperidad", label: "Provisión", emoji: "🌾", color: "from-lime-500/20 to-green-500/10", border: "border-lime-400/25", text: "text-lime-400", query: "provisión, prosperidad, bendición" },
  { id: "oracion", label: "Oración", emoji: "🙏", color: "from-fuchsia-500/20 to-pink-500/10", border: "border-fuchsia-400/25", text: "text-fuchsia-400", query: "oración, clamor, intercesión" },
];

const STORAGE_KEY = "ndfm_bible_keys";

function loadKeys() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
}
function saveKeys(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export default function BibleKeys({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cache, setCache] = useState(loadKeys);
  const [customTopics, setCustomTopics] = useState(() => JSON.parse(localStorage.getItem("ndfm_bible_keys_custom") || "[]"));
  const [showCustom, setShowCustom] = useState(false);
  const [customLabel, setCustomLabel] = useState("");
  const [customQuery, setCustomQuery] = useState("");

  const allTopics = [...DEFAULT_TOPICS, ...customTopics];

  const fetchVerses = async (topic) => {
    if (cache[topic.id]) { setSelected(topic); return; }
    setSelected(topic);
    setLoading(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un erudito bíblico. Busca en TODA la Biblia (Antiguo y Nuevo Testamento) los versículos más relevantes sobre el tema: "${topic.query}".

Devuelve EXACTAMENTE 12 versículos variados de diferentes libros. Para cada uno incluye la referencia y el texto completo del versículo (Reina Valera 1960). 

Responde en JSON.`,
      response_json_schema: {
        type: "object",
        properties: {
          verses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                ref: { type: "string" },
                text: { type: "string" }
              }
            }
          }
        }
      }
    });
    const verses = res?.verses || [];
    const newCache = { ...cache, [topic.id]: verses };
    setCache(newCache);
    saveKeys(newCache);
    setLoading(false);
  };

  const addCustomTopic = () => {
    if (!customLabel.trim()) return;
    const CUSTOM_COLORS = [
      { color: "from-pink-500/20 to-rose-500/10", border: "border-pink-400/25", text: "text-pink-400" },
      { color: "from-teal-500/20 to-cyan-500/10", border: "border-teal-400/25", text: "text-teal-400" },
      { color: "from-yellow-500/20 to-amber-500/10", border: "border-yellow-400/25", text: "text-yellow-400" },
    ];
    const c = CUSTOM_COLORS[customTopics.length % CUSTOM_COLORS.length];
    const newTopic = {
      id: `custom_${Date.now()}`,
      label: customLabel,
      emoji: "📁",
      ...c,
      query: customQuery || customLabel,
    };
    const updated = [...customTopics, newTopic];
    setCustomTopics(updated);
    localStorage.setItem("ndfm_bible_keys_custom", JSON.stringify(updated));
    setCustomLabel("");
    setCustomQuery("");
    setShowCustom(false);
  };

  const deleteCustom = (id) => {
    const updated = customTopics.filter(t => t.id !== id);
    setCustomTopics(updated);
    localStorage.setItem("ndfm_bible_keys_custom", JSON.stringify(updated));
    const newCache = { ...cache };
    delete newCache[id];
    setCache(newCache);
    saveKeys(newCache);
    if (selected?.id === id) setSelected(null);
  };

  const selectedVerses = selected ? (cache[selected.id] || []) : [];

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] to-[#1C1916] border-ndfm-gold/15 shadow-[0_0_25px_rgba(209,171,92,0.08)]' : 'bg-white border-amber-200/40 shadow-lg'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-ndfm-gold/30 to-amber-500/15 border border-ndfm-gold/30 flex items-center justify-center">
            <Key size={18} className="text-ndfm-gold" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Keys — Temas Bíblicos</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>{allTopics.length} categorías · Versículos por tema</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-ndfm-gold transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.25, ease: "easeOut" }} className="overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="px-6 pb-6 space-y-4">
              {/* Topic tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {allTopics.map(t => {
                  const isActive = selected?.id === t.id;
                  const isCustom = t.id.startsWith("custom_");
                  return (
                    <button key={t.id} onClick={() => fetchVerses(t)}
                      className={`relative p-3 rounded-xl border text-left transition-all bg-gradient-to-br ${t.color} ${t.border} ${
                        isActive ? `${t.text} shadow-lg ring-1 ring-current/30 scale-[1.02]` : `${t.text} opacity-60 hover:opacity-100`
                      }`}>
                      <span className="text-[18px]">{t.emoji}</span>
                      <p className="font-sans text-[11px] font-bold mt-1">{t.label}</p>
                      {cache[t.id] && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-current opacity-40" />}
                      {isCustom && (
                        <button onClick={(e) => { e.stopPropagation(); deleteCustom(t.id); }} className="absolute top-1.5 right-1.5 p-0.5 rounded-full opacity-0 hover:opacity-100 text-red-400 transition-opacity">
                          <Trash2 size={10} />
                        </button>
                      )}
                    </button>
                  );
                })}

                {/* Add custom topic */}
                <button onClick={() => setShowCustom(!showCustom)}
                  className={`p-3 rounded-xl border border-dashed transition-all ${isDark ? 'border-white/15 text-white/30 hover:border-ndfm-gold/40 hover:text-ndfm-gold' : 'border-gray-300 text-gray-400 hover:border-amber-400 hover:text-amber-500'}`}>
                  <FolderPlus size={18} className="mx-auto" />
                  <p className="font-sans text-[10px] font-bold mt-1 text-center">Crear Tema</p>
                </button>
              </div>

              {/* Custom topic form */}
              <AnimatePresence>
                {showCustom && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className={`p-4 rounded-2xl border space-y-3 ${isDark ? 'bg-white/[0.03] border-white/8' : 'bg-gray-50 border-gray-100'}`}>
                      <input value={customLabel} onChange={e => setCustomLabel(e.target.value)} placeholder="Nombre del tema (ej: Gozo)" className={`w-full px-3 py-2 rounded-xl text-[13px] font-sans border outline-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-ndfm-gold' : 'bg-white border-gray-200 focus:border-amber-400'}`} />
                      <input value={customQuery} onChange={e => setCustomQuery(e.target.value)} placeholder="Palabras clave (ej: gozo, alegría, regocijo)" className={`w-full px-3 py-2 rounded-xl text-[13px] font-sans border outline-none ${isDark ? 'bg-black/30 border-white/10 text-white focus:border-ndfm-gold' : 'bg-white border-gray-200 focus:border-amber-400'}`} />
                      <div className="flex gap-2">
                        <button onClick={() => setShowCustom(false)} className={`px-3 py-2 rounded-xl font-sans text-[12px] border ${isDark ? 'border-white/10 text-white/50' : 'border-gray-200 text-gray-500'}`}>Cancelar</button>
                        <button onClick={addCustomTopic} disabled={!customLabel.trim()} className="flex-1 px-3 py-2 rounded-xl font-sans text-[12px] font-bold bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark shadow-gold disabled:opacity-40">
                          <FolderPlus size={12} className="inline mr-1" /> Crear
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Selected topic verses */}
              <AnimatePresence>
                {selected && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[16px]">{selected.emoji}</span>
                        <span className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>{selected.label}</span>
                      </div>
                      <button onClick={() => setSelected(null)} className={`p-1 rounded-full ${isDark ? 'text-white/30 hover:text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                        <X size={14} />
                      </button>
                    </div>

                    {loading ? (
                      <div className="flex items-center justify-center py-8 gap-2">
                        <Loader2 size={18} className="animate-spin text-ndfm-gold" />
                        <span className="font-sans text-[12px] text-ndfm-gold/70">Buscando en las Escrituras...</span>
                      </div>
                    ) : (
                      <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
                        {selectedVerses.map((v, i) => {
                          const VERSE_COLORS = [selected.color, "from-white/[0.04] to-transparent"];
                          return (
                            <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                              className={`p-3 rounded-xl border bg-gradient-to-r ${VERSE_COLORS[i % 2]} ${selected.border}`}>
                              <span className={`font-sans text-[10px] font-bold ${selected.text} uppercase tracking-wider`}>{v.ref}</span>
                              <p className={`font-serif text-[13px] leading-relaxed mt-1 ${isDark ? 'text-white/70' : 'text-gray-700'}`}>{v.text}</p>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}