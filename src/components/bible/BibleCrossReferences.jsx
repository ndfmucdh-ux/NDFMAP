import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, Loader2, X, BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BibleCrossReferences({ bookName, chapter, verseNum, verseText, isDark, onClose, onNavigate }) {
  const [refs, setRefs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const fetchRefs = async () => {
    if (loaded) return;
    setLoading(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un erudito bíblico. Para el versículo ${bookName} ${chapter}:${verseNum} que dice: "${verseText}"

Encuentra 5-6 referencias cruzadas bíblicas que estén directamente relacionadas con este versículo.

Para cada referencia incluye:
- "ref": La referencia completa (ej: "Juan 3:16")
- "text_preview": Un resumen corto del versículo referenciado (máximo 15 palabras)
- "connection": Por qué está relacionado en 8-12 palabras

Responde en español. Solo versículos reales de la Biblia.`,
      response_json_schema: {
        type: "object",
        properties: {
          references: {
            type: "array",
            items: {
              type: "object",
              properties: {
                ref: { type: "string" },
                text_preview: { type: "string" },
                connection: { type: "string" }
              }
            }
          }
        }
      }
    });
    setRefs(res?.references || []);
    setLoading(false);
    setLoaded(true);
  };

  // Auto-fetch on mount
  useState(() => { fetchRefs(); });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className={`w-full sm:max-w-[460px] max-h-[80vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl p-6 ${
          isDark ? 'bg-[#1A1714] border-cyan-500/20' : 'bg-white border-cyan-200'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link2 size={16} className="text-cyan-500" />
              <span className={`font-sans text-[10px] font-bold uppercase tracking-[2px] text-cyan-500`}>Referencias Cruzadas</span>
            </div>
            <p className={`font-serif font-bold text-[18px] ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {bookName} {chapter}:{verseNum}
            </p>
          </div>
          <button onClick={onClose} className={`p-2 rounded-full ${isDark ? 'hover:bg-white/10 text-white/50' : 'hover:bg-gray-100 text-gray-400'}`}>
            <X size={18} />
          </button>
        </div>

        {/* Source verse */}
        <div className={`p-3 rounded-xl mb-5 border ${isDark ? 'bg-cyan-500/5 border-cyan-500/10' : 'bg-cyan-50 border-cyan-100'}`}>
          <p className={`font-serif text-[13px] italic leading-relaxed ${isDark ? 'text-white/60' : 'text-gray-600'}`}>
            "{verseText}"
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-10 gap-2">
            <Loader2 size={18} className="animate-spin text-cyan-500" />
            <span className="font-sans text-[12px] text-cyan-500/60">Buscando referencias...</span>
          </div>
        )}

        {refs && refs.length > 0 && (
          <div className="space-y-3">
            {refs.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className={`p-3.5 rounded-xl border transition-colors cursor-default ${
                  isDark ? 'bg-white/[0.02] border-white/8 hover:border-cyan-500/20' : 'bg-gray-50 border-gray-100 hover:border-cyan-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <BookOpen size={12} className="text-cyan-500" />
                  <span className={`font-sans text-[11px] font-bold text-cyan-500`}>{r.ref}</span>
                </div>
                <p className={`font-serif text-[13px] leading-relaxed mb-1 ${isDark ? 'text-white/75' : 'text-gray-700'}`}>
                  {r.text_preview}
                </p>
                <p className={`font-sans text-[10px] italic ${isDark ? 'text-white/35' : 'text-gray-400'}`}>
                  {r.connection}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {refs && refs.length === 0 && (
          <p className={`text-center font-sans text-[13px] py-6 ${isDark ? 'text-white/40' : 'text-gray-400'}`}>
            No se encontraron referencias cruzadas.
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}