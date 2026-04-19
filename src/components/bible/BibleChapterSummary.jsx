import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BibleChapterSummary({ bookName, chapter, verses, isDark }) {
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cacheKey, setCacheKey] = useState("");

  const currentKey = `${bookName}-${chapter}`;

  const generate = async () => {
    if (summary && cacheKey === currentKey) { setOpen(!open); return; }
    setOpen(true);
    setLoading(true);
    setSummary(null);

    const verseTexts = verses.slice(0, 40).map(v => `${v.verse}. ${v.text}`).join("\n");

    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un pastor y erudito bíblico. Resume este capítulo de la Biblia de forma clara y edificante para un joven cristiano.

Capítulo: ${bookName} ${chapter}

Texto:
${verseTexts}

Proporciona tu respuesta en JSON con:
1. "resumen": Un resumen de 3-4 oraciones del capítulo
2. "tema_principal": El tema principal en 3-5 palabras
3. "personajes": Lista de personajes mencionados (máximo 4 nombres)
4. "leccion": Una lección espiritual práctica en 1-2 oraciones
5. "versiculo_clave": El número del versículo más importante del capítulo (solo el número)

Responde SOLO en español.`,
      response_json_schema: {
        type: "object",
        properties: {
          resumen: { type: "string" },
          tema_principal: { type: "string" },
          personajes: { type: "array", items: { type: "string" } },
          leccion: { type: "string" },
          versiculo_clave: { type: "string" }
        }
      }
    });

    if (res && res.resumen) {
      setSummary(res);
      setCacheKey(currentKey);
    }
    setLoading(false);
  };

  return (
    <div className="mb-6">
      <button
        onClick={generate}
        className={`flex items-center gap-2 mx-auto px-5 py-2.5 rounded-full border transition-all bg-gradient-to-r ${
          open
            ? isDark ? 'from-purple-500/20 to-violet-500/10 border-purple-400/40 text-purple-300 shadow-md' : 'from-purple-50 to-violet-50 border-purple-200 text-purple-600'
            : isDark ? 'from-purple-500/10 to-violet-500/5 border-purple-500/20 text-purple-400 hover:from-purple-500/20 hover:border-purple-400/40' : 'from-purple-50 to-violet-50 border-purple-200 text-purple-500 hover:shadow-md'
        }`}
      >
        <Sparkles size={14} />
        <span className="font-sans text-[11px] font-bold">Resumen IA del Capítulo</span>
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className={`mt-4 p-5 rounded-2xl border ${isDark ? 'bg-purple-900/10 border-purple-500/15' : 'bg-purple-50/50 border-purple-200/30'}`}>
              {loading ? (
                <div className="flex items-center justify-center py-6 gap-2">
                  <Loader2 size={18} className="animate-spin text-purple-400" />
                  <span className="font-sans text-[12px] text-purple-400/70">Generando resumen...</span>
                </div>
              ) : summary ? (
                <div className="space-y-4">
                  {/* Theme */}
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full font-sans text-[10px] font-bold ${isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-600'}`}>
                      {summary.tema_principal}
                    </span>
                    {summary.versiculo_clave && (
                      <span className={`px-2 py-1 rounded-full font-sans text-[10px] font-bold ${isDark ? 'bg-ndfm-gold/15 text-ndfm-gold' : 'bg-amber-100 text-amber-600'}`}>
                        v.{summary.versiculo_clave} clave
                      </span>
                    )}
                  </div>

                  {/* Summary */}
                  <p className={`font-serif text-[14px] leading-relaxed ${isDark ? 'text-white/75' : 'text-gray-700'}`}>
                    {summary.resumen}
                  </p>

                  {/* Characters */}
                  {summary.personajes && summary.personajes.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-sans text-[10px] font-bold ${isDark ? 'text-white/35' : 'text-gray-400'}`}>Personajes:</span>
                      {summary.personajes.map((p, i) => (
                        <span key={i} className={`px-2 py-0.5 rounded-full font-sans text-[10px] ${isDark ? 'bg-white/5 text-white/60' : 'bg-gray-100 text-gray-600'}`}>
                          {p}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Lesson */}
                  <div className={`p-3 rounded-xl border ${isDark ? 'bg-ndfm-gold/5 border-ndfm-gold/15' : 'bg-amber-50/50 border-amber-200/20'}`}>
                    <p className={`font-sans text-[10px] font-bold mb-1 ${isDark ? 'text-ndfm-gold/70' : 'text-amber-600'}`}>💡 LECCIÓN</p>
                    <p className={`font-serif text-[13px] italic ${isDark ? 'text-white/70' : 'text-gray-600'}`}>{summary.leccion}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}