import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Loader2, Sparkles, BookOpen, Target, Brain, ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BibleGrowthDashboard({ isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const generateReport = async () => {
    setLoading(true);
    setOpen(true);
    try {
      const me = await base44.auth.me();
      if (!me) { setLoading(false); return; }

      const notes = await base44.entities.NotaBiblica.filter({ user_email: me.email }, "-date", 50);
      const chaptersRead = me.chapters_read || 0;
      const streak = me.bible_streak || 0;
      const points = me.points || 0;
      const savedRaw = me.bible_saved ? JSON.parse(me.bible_saved) : [];
      const highlightsRaw = me.bible_highlights ? JSON.parse(me.bible_highlights) : {};

      const notesText = notes.slice(0, 20).map(n => `${n.verse}: ${n.text}`).join("; ");
      const savedBooks = savedRaw.map(s => s.bookName).filter(Boolean);
      const bookFreq = {};
      savedBooks.forEach(b => { bookFreq[b] = (bookFreq[b] || 0) + 1; });
      const topBooks = Object.entries(bookFreq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);
      const highlightCount = Object.keys(highlightsRaw).length;

      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un mentor espiritual cristiano. Analiza la actividad bíblica de este usuario y genera un reporte de crecimiento espiritual semanal.

DATOS DEL USUARIO:
- Capítulos leídos total: ${chaptersRead}
- Racha de lectura: ${streak} días
- Puntos de fe: ${points}
- Versículos guardados: ${savedRaw.length}
- Versículos resaltados: ${highlightCount}
- Notas personales (últimas): ${notesText || "Sin notas aún"}
- Libros más leídos/guardados: ${topBooks.join(", ") || "No hay datos suficientes"}

Genera un JSON con:
- overall_score (1-100): puntuación de madurez espiritual
- level: "Semilla", "Brote", "Árbol Joven", "Árbol Firme", o "Roble de Justicia"
- weekly_summary: resumen de 2 oraciones sobre su crecimiento
- strengths: array de 2-3 fortalezas espirituales detectadas
- growth_areas: array de 2-3 áreas donde puede crecer más
- suggested_topics: array de 3 temas de estudio recomendados con razón breve
- next_challenge: un desafío específico para la próxima semana
- verse_for_week: un versículo motivacional personalizado con referencia

Responde SOLO en español. Sé animador y pastoral.`,
        response_json_schema: {
          type: "object",
          properties: {
            overall_score: { type: "number" },
            level: { type: "string" },
            weekly_summary: { type: "string" },
            strengths: { type: "array", items: { type: "string" } },
            growth_areas: { type: "array", items: { type: "string" } },
            suggested_topics: { type: "array", items: { type: "object", properties: { topic: { type: "string" }, reason: { type: "string" } }, required: ["topic", "reason"] } },
            next_challenge: { type: "string" },
            verse_for_week: { type: "string" }
          }
        }
      });
      setReport(res);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const scoreColor = (score) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    if (score >= 40) return "text-sky-400";
    return "text-violet-400";
  };

  const scoreGradient = (score) => {
    if (score >= 80) return "from-emerald-500 to-teal-500";
    if (score >= 60) return "from-amber-500 to-yellow-500";
    if (score >= 40) return "from-sky-500 to-blue-500";
    return "from-violet-500 to-purple-500";
  };

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border-emerald-500/15 shadow-[0_0_25px_rgba(16,185,129,0.06)]' : 'bg-white border-emerald-200/40 shadow-lg'}`}>
      <button onClick={() => { if (report) setOpen(!open); else generateReport(); }} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3.5 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/25 to-teal-500/15 border border-emerald-400/25 flex items-center justify-center"
          >
            <TrendingUp size={18} className="text-emerald-400" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Mi Crecimiento Espiritual</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Dashboard IA de madurez bíblica</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {report && <span className={`font-sans text-[20px] font-black ${scoreColor(report.overall_score)}`}>{report.overall_score}</span>}
          <ChevronDown size={16} className={`text-ndfm-gold transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-6 pb-6">
              {loading && !report ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <Loader2 size={28} className="text-emerald-400 animate-spin" />
                  <p className={`font-sans text-[12px] ${isDark ? 'text-white/40' : 'text-gray-500'}`}>Analizando tu recorrido espiritual...</p>
                </div>
              ) : report ? (
                <div className="space-y-5">
                  {/* Score + Level */}
                  <div className="flex items-center gap-4">
                    <div className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${scoreGradient(report.overall_score)} flex items-center justify-center shadow-lg`}>
                      <span className="font-sans font-black text-[28px] text-white">{report.overall_score}</span>
                      <div className="absolute -top-1 -right-1 bg-ndfm-dark border border-white/20 px-2 py-0.5 rounded-full">
                        <span className="font-sans text-[8px] font-bold text-ndfm-gold">/ 100</span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className={`font-sans text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-gray-500'}`}>Tu nivel</p>
                      <p className={`font-serif font-bold text-[20px] ${scoreColor(report.overall_score)}`}>{report.level}</p>
                      <p className={`font-sans text-[12px] mt-1 ${isDark ? 'text-white/60' : 'text-gray-600'}`}>{report.weekly_summary}</p>
                    </div>
                  </div>

                  {/* Strengths */}
                  <div>
                    <p className="font-sans text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Sparkles size={10} /> Fortalezas</p>
                    <div className="space-y-1.5">
                      {report.strengths?.map((s, i) => (
                        <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? 'bg-emerald-500/8 border border-emerald-500/10' : 'bg-emerald-50 border border-emerald-200/30'}`}>
                          <span className="text-emerald-400 text-[11px]">✦</span>
                          <span className={`font-sans text-[12px] ${isDark ? 'text-white/75' : 'text-gray-700'}`}>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Growth Areas */}
                  <div>
                    <p className="font-sans text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Target size={10} /> Áreas de Crecimiento</p>
                    <div className="space-y-1.5">
                      {report.growth_areas?.map((s, i) => (
                        <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? 'bg-amber-500/8 border border-amber-500/10' : 'bg-amber-50 border border-amber-200/30'}`}>
                          <span className="text-amber-400 text-[11px]">→</span>
                          <span className={`font-sans text-[12px] ${isDark ? 'text-white/75' : 'text-gray-700'}`}>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Suggested Topics */}
                  <div>
                    <p className="font-sans text-[10px] font-bold text-sky-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Brain size={10} /> Temas Sugeridos</p>
                    <div className="space-y-2">
                      {report.suggested_topics?.map((t, i) => (
                        <div key={i} className={`p-3 rounded-xl border ${isDark ? 'bg-sky-500/8 border-sky-500/10' : 'bg-sky-50 border-sky-200/30'}`}>
                          <p className={`font-sans text-[13px] font-bold ${isDark ? 'text-white/85' : 'text-gray-800'}`}>{t.topic}</p>
                          <p className={`font-sans text-[11px] mt-0.5 ${isDark ? 'text-white/45' : 'text-gray-500'}`}>{t.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Challenge + Verse */}
                  <div className={`p-4 rounded-2xl border ${isDark ? 'bg-gradient-to-r from-violet-500/10 to-fuchsia-500/5 border-violet-500/15' : 'bg-violet-50/50 border-violet-200/30'}`}>
                    <p className="font-sans text-[10px] font-bold text-violet-400 uppercase tracking-wider mb-1">🎯 Desafío Semanal</p>
                    <p className={`font-sans text-[13px] font-semibold ${isDark ? 'text-white/80' : 'text-gray-800'}`}>{report.next_challenge}</p>
                  </div>

                  <div className={`p-4 rounded-2xl border text-center ${isDark ? 'bg-ndfm-gold/5 border-ndfm-gold/15' : 'bg-amber-50/50 border-amber-200/30'}`}>
                    <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">📖 Versículo de la Semana</p>
                    <p className={`font-serif text-[14px] italic ${isDark ? 'text-white/80' : 'text-gray-700'}`}>"{report.verse_for_week}"</p>
                  </div>

                  <button onClick={() => { setReport(null); setLoading(true); generateReport(); }} className="w-full py-2.5 rounded-xl bg-white/5 border border-white/8 hover:border-emerald-500/30 text-white/40 hover:text-emerald-400 font-sans text-[10px] font-bold transition-all flex items-center justify-center gap-1.5">
                    <Sparkles size={10} /> Regenerar Análisis
                  </button>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}