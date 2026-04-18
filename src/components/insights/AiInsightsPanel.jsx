import { useState } from "react";
import { Sparkles, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import InsightCard from "./InsightCard";
import useAiInsights from "@/hooks/useAiInsights";
import { useAuth } from "@/lib/AuthContext";

export default function AiInsightsPanel({ contextType, contextData }) {
  const { user } = useAuth();
  const { insights, loading, triggerInsights, markSeen, toggleSave } = useAiInsights(user?.email);
  const [expanded, setExpanded] = useState(true);
  const [hasTriggered, setHasTriggered] = useState(false);

  if (!user) return null;

  const handleGenerate = () => {
    setHasTriggered(true);
    triggerInsights(contextType || "manual", contextData || "");
  };

  if (insights.length === 0 && !loading) {
    return (
      <section className="py-4 px-4 lg:px-20 max-w-[1200px] mx-auto">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-ndfm-gold/10 to-blue-500/10 border border-white/10 hover:border-ndfm-gold/30 transition-all group"
        >
          {loading ? (
            <Loader2 size={16} className="text-ndfm-gold animate-spin" />
          ) : (
            <Sparkles size={16} className="text-ndfm-gold group-hover:scale-110 transition-transform" />
          )}
          <span className="font-sans text-[13px] font-bold text-white/60 group-hover:text-ndfm-gold transition-colors">
            {hasTriggered ? "Generando inspiración..." : "✨ Obtener Sugerencias Personalizadas con IA"}
          </span>
        </button>
      </section>
    );
  }

  return (
    <section className="py-4 px-4 lg:px-20 max-w-[1200px] mx-auto">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between mb-3 group"
      >
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-ndfm-gold" />
          <span className="font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase">
            PARA TI HOY
          </span>
          {loading && <Loader2 size={12} className="text-ndfm-gold animate-spin" />}
        </div>
        {expanded ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
      </button>

      {expanded && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {insights.slice(0, 3).map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              onDismiss={markSeen}
              onToggleSave={toggleSave}
            />
          ))}
        </div>
      )}

      {/* Refresh button */}
      {expanded && !loading && (
        <div className="flex justify-center mt-3">
          <button
            onClick={handleGenerate}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/8 hover:border-ndfm-gold/30 text-white/40 hover:text-ndfm-gold font-sans text-[10px] font-bold transition-all"
          >
            <Sparkles size={10} /> Nuevas Sugerencias
          </button>
        </div>
      )}
    </section>
  );
}