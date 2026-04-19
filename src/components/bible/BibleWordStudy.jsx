import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Languages, Loader2, X, BookOpen, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BibleWordStudy({ bookName, chapter, verseNum, verseText, isDark, onClose }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedWord, setSelectedWord] = useState(null);

  // Auto-fetch top words on mount
  useState(() => {
    (async () => {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un experto en hebreo bíblico y griego koiné. Analiza ${bookName} ${chapter}:${verseNum}: "${verseText}"

Identifica las 4 palabras más importantes teológicamente de este versículo. Para cada una:
- "word_es": La palabra en español
- "word_original": La palabra en hebreo o griego original (con caracteres originales)
- "transliteration": Transliteración fonética
- "strongs": Número Strong's si lo conoces (ej: H430, G2316)
- "meaning": Significado completo y profundo en 15-20 palabras
- "usage_note": Cómo se usa esta palabra en otros pasajes (10-15 palabras)

Responde en español.`,
        response_json_schema: {
          type: "object",
          properties: {
            words: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  word_es: { type: "string" },
                  word_original: { type: "string" },
                  transliteration: { type: "string" },
                  strongs: { type: "string" },
                  meaning: { type: "string" },
                  usage_note: { type: "string" }
                }
              }
            }
          }
        }
      });
      setResult(res?.words || []);
      setLoading(false);
    })();
  });

  const COLORS = [
    { bg: "from-violet-500/15 to-purple-500/5", border: "border-violet-500/20", text: "text-violet-400", glow: "shadow-[0_0_15px_rgba(139,92,246,0.1)]" },
    { bg: "from-sky-500/15 to-cyan-500/5", border: "border-sky-500/20", text: "text-sky-400", glow: "shadow-[0_0_15px_rgba(14,165,233,0.1)]" },
    { bg: "from-rose-500/15 to-pink-500/5", border: "border-rose-500/20", text: "text-rose-400", glow: "shadow-[0_0_15px_rgba(244,63,94,0.1)]" },
    { bg: "from-emerald-500/15 to-teal-500/5", border: "border-emerald-500/20", text: "text-emerald-400", glow: "shadow-[0_0_15px_rgba(16,185,129,0.1)]" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 50, opacity: 0, scale: 0.95 }}
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-[500px] max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl bg-gradient-to-br from-[#1E1920] via-[#1A1714] to-[#171411] border-violet-500/15"
      >
        {/* Header */}
        <div className="p-5 pb-3 border-b border-white/8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/30 to-purple-600/20 flex items-center justify-center shadow-[0_0_12px_rgba(139,92,246,0.15)]">
                  <Languages size={16} className="text-violet-400" />
                </div>
                <span className="font-sans text-[10px] font-black text-violet-400 uppercase tracking-[2px]">Estudio de Palabras</span>
              </div>
              <p className="font-serif font-bold text-white text-[18px]">{bookName} {chapter}:{verseNum}</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
          </div>
          <p className="font-serif text-[13px] italic text-white/50 mt-2 leading-relaxed">"{verseText}"</p>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex flex-col items-center py-10 gap-3">
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                <Sparkles size={24} className="text-violet-400" />
              </motion.div>
              <span className="font-sans text-[12px] text-violet-400/60">Analizando idiomas originales...</span>
            </div>
          ) : (
            <div className="space-y-3">
              {result?.map((w, i) => {
                const c = COLORS[i % COLORS.length];
                const isExpanded = selectedWord === i;
                return (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => setSelectedWord(isExpanded ? null : i)}
                    className={`w-full text-left bg-gradient-to-r ${c.bg} border ${c.border} rounded-2xl p-4 transition-all ${c.glow} hover:scale-[1.01] active:scale-[0.99]`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`font-serif font-bold text-[16px] ${c.text}`}>{w.word_es}</span>
                        {w.strongs && <span className="font-sans text-[9px] font-bold bg-white/10 px-2 py-0.5 rounded-full text-white/40">{w.strongs}</span>}
                      </div>
                      <span className="font-serif text-[18px] text-white/80">{w.word_original}</span>
                    </div>
                    <p className="font-sans text-[10px] text-white/35 italic mb-1">{w.transliteration}</p>
                    
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className={`mt-3 pt-3 border-t border-white/8 space-y-2`}>
                            <div>
                              <p className="font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider mb-1">Significado</p>
                              <p className="font-serif text-[13px] text-white/75 leading-relaxed">{w.meaning}</p>
                            </div>
                            <div>
                              <p className="font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider mb-1">Uso Bíblico</p>
                              <p className="font-serif text-[12px] text-white/55 leading-relaxed italic">{w.usage_note}</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {!isExpanded && (
                      <p className="font-serif text-[12px] text-white/55 line-clamp-1 mt-1">{w.meaning}</p>
                    )}
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}