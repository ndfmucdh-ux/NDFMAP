import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, User, BookOpen, Target, CheckCircle2, ChevronDown, Star, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AiMentorMatcher({ user, areas, goals, selectedCategories, onMatchAccepted }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showRoadmap, setShowRoadmap] = useState(false);

  const handleMatch = async () => {
    if (!goals?.trim()) return;
    setLoading(true);
    setResult(null);
    const res = await base44.functions.invoke("aiMentorMatch", {
      goals,
      areas: selectedCategories,
      user_name: user.full_name || user.email,
      user_email: user.email,
    });
    setResult(res.data?.match || res.data);
    setLoading(false);
  };

  const handleAccept = () => {
    if (!result) return;
    onMatchAccepted({
      mentor_email: result.matched_mentor_email,
      mentor_name: result.matched_mentor_name,
      roadmap: result.roadmap,
      suggested_area: result.suggested_area,
    });
  };

  const TYPE_ICONS = { reunion: "🤝", lectura: "📖", tarea: "✏️", servicio: "🙌", reflexion: "🙏" };
  const HEALTH_COLORS = { excellent: "text-green-400", good: "text-emerald-400", needs_attention: "text-yellow-400", urgent: "text-red-400" };

  return (
    <div className="space-y-4">
      <button onClick={handleMatch} disabled={loading || !goals?.trim()}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-sans font-bold text-[13px] shadow-lg disabled:opacity-40 transition-all flex items-center justify-center gap-2">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {loading ? "Buscando tu mentor ideal..." : "✨ Matching Inteligente con IA"}
      </button>

      <AnimatePresence>
        {result && !result.message && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="bg-gradient-to-br from-[#1A1A2E] to-[#16213E] border border-purple-500/20 rounded-2xl overflow-hidden">
            
            {/* Match Header */}
            <div className="p-5 border-b border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={14} className="text-yellow-400" />
                <span className="font-sans text-[10px] font-bold text-yellow-400 uppercase tracking-wider">Match Encontrado</span>
                <span className="ml-auto font-sans text-[11px] font-bold text-purple-400">{result.compatibility_score}% compatible</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                  <User size={20} className="text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans font-bold text-white text-[15px]">{result.matched_mentor_name}</p>
                  <p className="font-sans text-[11px] text-purple-300/70">{result.suggested_area}</p>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} className={i < Math.round(result.compatibility_score / 20) ? "text-yellow-400 fill-yellow-400" : "text-white/10"} />
                  ))}
                </div>
              </div>
              <p className="font-serif text-[12px] text-white/60 mt-3 leading-relaxed italic">"{result.match_reason}"</p>
            </div>

            {/* Roadmap Preview */}
            <button onClick={() => setShowRoadmap(!showRoadmap)}
              className="w-full flex items-center justify-between px-5 py-3 text-left hover:bg-white/3 transition-colors">
              <span className="font-sans text-[11px] font-bold text-white/50 flex items-center gap-2">
                <Target size={12} className="text-purple-400" /> Hoja de Ruta Personalizada ({result.roadmap?.length || 0} hitos)
              </span>
              <ChevronDown size={14} className={`text-white/30 transition-transform ${showRoadmap ? "rotate-180" : ""}`} />
            </button>

            {showRoadmap && (
              <div className="px-5 pb-4 space-y-2">
                {(result.roadmap || []).map((step, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-white/3 border border-white/5 rounded-xl">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center shrink-0 text-[14px]">
                      {TYPE_ICONS[step.type] || "📌"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-sans text-[9px] font-bold text-purple-400 uppercase">Semana {step.week}</span>
                      </div>
                      <p className="font-sans text-[12px] font-bold text-white mt-0.5">{step.title}</p>
                      <p className="font-sans text-[10px] text-white/40 mt-0.5">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Verses */}
            {result.suggested_verses?.length > 0 && (
              <div className="px-5 pb-4">
                <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2 flex items-center gap-1"><BookOpen size={10} /> Versículos para tu camino</p>
                <div className="space-y-2">
                  {result.suggested_verses.map((v, i) => (
                    <div key={i} className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3">
                      <p className="font-sans text-[10px] font-bold text-ndfm-gold">{v.reference}</p>
                      <p className="font-serif text-[11px] text-white/70 italic mt-0.5">"{v.text}"</p>
                      <p className="font-sans text-[9px] text-white/30 mt-1">{v.relevance}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accept Button */}
            <div className="p-5 border-t border-white/5">
              <button onClick={handleAccept}
                className="w-full py-3.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2">
                <CheckCircle2 size={16} /> Aceptar Match y Crear Proceso
              </button>
            </div>
          </motion.div>
        )}

        {result?.message && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-center">
            <p className="font-sans text-[12px] text-yellow-400">{result.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}