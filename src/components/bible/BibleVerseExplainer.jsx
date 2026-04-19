import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Loader2, BookOpen, Languages, Lightbulb } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BibleVerseExplainer({ bookName, chapter, verseNum, verseText, onClose, isDark }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const explain = async () => {
    setLoading(true);
    setError(false);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un erudito bíblico. Explica este versículo de manera clara y profunda para un joven cristiano:

Versículo: "${verseText}" — ${bookName} ${chapter}:${verseNum}

Proporciona tu respuesta en formato JSON con:
1. "contexto_historico": 2-3 oraciones sobre el contexto histórico y cultural
2. "significado_original": 1-2 oraciones sobre el significado en hebreo/griego de las palabras clave
3. "aplicacion_practica": 2-3 oraciones sobre cómo aplicar este versículo hoy
4. "conexion": 1 versículo relacionado con referencia

Responde SOLO en español.`,
      response_json_schema: {
        type: "object",
        properties: {
          contexto_historico: { type: "string" },
          significado_original: { type: "string" },
          aplicacion_practica: { type: "string" },
          conexion: { type: "string" }
        }
      }
    });
    if (res && res.contexto_historico) {
      setData(res);
    } else {
      setError(true);
    }
    setLoading(false);
  };

  if (!data && !loading && !error) {
    explain();
  }

  const sections = data ? [
    { icon: BookOpen, label: "Contexto Histórico", text: data.contexto_historico, color: "sky" },
    { icon: Languages, label: "Significado Original", text: data.significado_original, color: "violet" },
    { icon: Lightbulb, label: "Aplicación Práctica", text: data.aplicacion_practica, color: "amber" },
    { icon: Sparkles, label: "Versículo Relacionado", text: data.conexion, color: "rose" },
  ] : [];

  const colorMap = {
    sky: isDark ? "bg-sky-900/20 border-sky-500/20 text-sky-300" : "bg-sky-50 border-sky-200 text-sky-700",
    violet: isDark ? "bg-violet-900/20 border-violet-500/20 text-violet-300" : "bg-violet-50 border-violet-200 text-violet-700",
    amber: isDark ? "bg-amber-900/20 border-amber-500/20 text-amber-300" : "bg-amber-50 border-amber-200 text-amber-700",
    rose: isDark ? "bg-rose-900/20 border-rose-500/20 text-rose-300" : "bg-rose-50 border-rose-200 text-rose-700",
  };
  const iconColorMap = { sky: "text-sky-400", violet: "text-violet-400", amber: "text-amber-400", rose: "text-rose-400" };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center" onClick={onClose}>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className={`w-full max-w-[500px] max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-6 border ${isDark ? 'bg-[#1A1714] border-ndfm-gold/20' : 'bg-white border-gray-200'} shadow-2xl`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={14} className="text-ndfm-gold" />
              <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">Explicación IA</span>
            </div>
            <h3 className={`font-serif font-bold text-[18px] ${isDark ? 'text-white' : 'text-gray-900'}`}>{bookName} {chapter}:{verseNum}</h3>
          </div>
          <button onClick={onClose} className={`p-2 rounded-full ${isDark ? 'hover:bg-white/10 text-white/50' : 'hover:bg-gray-100 text-gray-400'}`}>
            <X size={18} />
          </button>
        </div>

        {/* Original verse */}
        <div className={`p-4 rounded-2xl border mb-5 ${isDark ? 'bg-ndfm-gold/5 border-ndfm-gold/15' : 'bg-amber-50/50 border-amber-200/30'}`}>
          <p className={`font-serif text-[14px] italic leading-relaxed ${isDark ? 'text-white/80' : 'text-gray-700'}`}>
            "{verseText}"
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center py-10 gap-3">
            <Loader2 size={28} className="animate-spin text-ndfm-gold" />
            <p className="font-sans text-[12px] text-ndfm-gold/70">Analizando contexto bíblico...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-8">
            <p className={`font-sans text-[13px] ${isDark ? 'text-white/50' : 'text-gray-500'}`}>No se pudo generar la explicación. Intenta de nuevo.</p>
            <button onClick={() => { setError(false); setData(null); }} className="mt-3 font-sans text-[12px] font-bold text-ndfm-gold">Reintentar</button>
          </div>
        )}

        {data && (
          <div className="space-y-3">
            {sections.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-4 rounded-2xl border ${colorMap[s.color]}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={14} className={iconColorMap[s.color]} />
                    <span className="font-sans text-[10px] font-bold uppercase tracking-[1.5px]">{s.label}</span>
                  </div>
                  <p className={`font-sans text-[13px] leading-relaxed ${isDark ? 'text-white/75' : 'text-gray-700'}`}>{s.text}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}