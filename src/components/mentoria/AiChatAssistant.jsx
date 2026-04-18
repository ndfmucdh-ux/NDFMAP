import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, BookOpen, AlertTriangle, Heart, ChevronDown, Info, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const HEALTH_MAP = {
  excellent: { label: "Excelente", color: "bg-green-500", text: "text-green-400" },
  good: { label: "Bien", color: "bg-emerald-500", text: "text-emerald-400" },
  needs_attention: { label: "Necesita Atención", color: "bg-yellow-500", text: "text-yellow-400" },
  urgent: { label: "Urgente", color: "bg-red-500", text: "text-red-400" },
};

const ALERT_ICONS = {
  info: <Info size={12} className="text-blue-400" />,
  warning: <AlertTriangle size={12} className="text-yellow-400" />,
  urgent: <AlertCircle size={12} className="text-red-400" />,
};

export default function AiChatAssistant({ solicitud, messages, sessions, userEmail }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [expanded, setExpanded] = useState(true);

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);

    // Fetch prayer requests for the mentee
    let prayers = [];
    try {
      prayers = await base44.entities.PeticionOracion.filter(
        { created_by: solicitud.user_email },
        "-created_date", 10
      );
    } catch {}

    const res = await base44.functions.invoke("aiMentorChatAssist", {
      solicitud_id: solicitud.id,
      chat_history: messages.slice(-20).map(m => ({ user_name: m.user_name, text: m.text })),
      session_notes: sessions.map(s => ({ date: s.date, notes: s.notes, topics: s.topics, next_steps: s.next_steps })),
      prayer_requests: prayers.map(p => ({ texto: p.texto, categoria: p.categoria })),
      mentee_name: solicitud.user_name,
      area: solicitud.area,
    });

    setResult(res.data);
    setLoading(false);
  };

  const health = result?.overall_health ? HEALTH_MAP[result.overall_health] : null;

  return (
    <div>
      <button onClick={handleAnalyze} disabled={loading}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600/80 to-purple-600/80 hover:from-violet-500 hover:to-purple-500 text-white font-sans font-bold text-[11px] disabled:opacity-50 transition-all flex items-center justify-center gap-2 border border-purple-500/20">
        {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
        {loading ? "Analizando..." : "🧠 Asistente IA — Analizar Mentoría"}
      </button>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="mt-3 bg-gradient-to-br from-[#1A1A2E] to-[#16213E] border border-purple-500/15 rounded-2xl overflow-hidden">
            
            {/* Header */}
            <button onClick={() => setExpanded(!expanded)}
              className="w-full flex items-center justify-between p-4 hover:bg-white/3 transition-colors">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-purple-400" />
                <span className="font-sans text-[11px] font-bold text-white">Análisis de Mentoría IA</span>
                {health && (
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${health.text} bg-white/5`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${health.color}`} />
                    {health.label}
                  </span>
                )}
              </div>
              <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>

            {expanded && (
              <div className="px-4 pb-4 space-y-4">
                {/* Alerts */}
                {result.pastoral_alerts?.length > 0 && (
                  <div className="space-y-2">
                    {result.pastoral_alerts.map((a, i) => (
                      <div key={i} className={`flex items-start gap-2 p-3 rounded-xl border ${a.level === 'urgent' ? 'bg-red-500/10 border-red-500/20' : a.level === 'warning' ? 'bg-yellow-500/8 border-yellow-500/15' : 'bg-blue-500/8 border-blue-500/15'}`}>
                        <div className="mt-0.5">{ALERT_ICONS[a.level]}</div>
                        <p className="font-sans text-[11px] text-white/70">{a.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Progress Summary */}
                {result.progress_summary && (
                  <div>
                    <p className="font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider mb-1.5">Resumen de Progreso</p>
                    <p className="font-serif text-[12px] text-white/65 leading-relaxed">{result.progress_summary}</p>
                  </div>
                )}

                {/* Suggested Verses */}
                {result.suggested_verses?.length > 0 && (
                  <div>
                    <p className="font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <BookOpen size={10} /> Versículos Sugeridos
                    </p>
                    <div className="space-y-2">
                      {result.suggested_verses.map((v, i) => (
                        <div key={i} className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-2.5">
                          <p className="font-sans text-[10px] font-bold text-ndfm-gold">{v.reference}</p>
                          <p className="font-serif text-[11px] text-white/60 italic mt-0.5">"{v.text}"</p>
                          <p className="font-sans text-[9px] text-white/25 mt-1">{v.why}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Next Session Topics */}
                {result.next_session_topics?.length > 0 && (
                  <div>
                    <p className="font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider mb-2">Temas para la Próxima Sesión</p>
                    <div className="space-y-2">
                      {result.next_session_topics.map((t, i) => (
                        <div key={i} className="bg-white/3 border border-white/5 rounded-lg p-2.5">
                          <p className="font-sans text-[11px] font-bold text-white">{t.topic}</p>
                          <p className="font-sans text-[10px] text-white/40 mt-0.5">{t.reason}</p>
                          {t.suggested_activity && (
                            <p className="font-sans text-[9px] text-purple-400 mt-1">💡 {t.suggested_activity}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Prayer */}
                {result.personalized_prayer && (
                  <div className="bg-ndfm-gold/5 border border-ndfm-gold/10 rounded-xl p-3">
                    <p className="font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Heart size={10} /> Oración Personalizada
                    </p>
                    <p className="font-serif text-[12px] text-white/60 italic leading-relaxed">{result.personalized_prayer}</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}