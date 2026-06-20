import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle2, XCircle, Award, RotateCcw, Loader2, Sparkles } from "lucide-react";

export default function SermonQuiz({ sermon }) {
  const [questions, setQuestions] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [alreadyPassed, setAlreadyPassed] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then(async (a) => {
      if (a) {
        const me = await base44.auth.me();
        setUser(me);
        const prev = await base44.entities.SermonQuizResponse.filter({ sermon_id: sermon.id, user_email: me.email }, "-created_date", 20);
        if (prev.some(r => r.passed)) setAlreadyPassed(true);
      }
    }).catch(() => {});
  }, [sermon.id]);

  const generateQuiz = async () => {
    setGenerating(true);
    const summary = sermon.ai_summary || sermon.title;
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Basándote en este resumen de un sermón/clase apostólica, genera exactamente 5 preguntas de comprensión en español. Cada pregunta debe tener 4 opciones (A, B, C, D) y una respuesta correcta.

Título: ${sermon.title}
Predicador: ${sermon.speaker}
Resumen: ${summary}

Las preguntas deben evaluar comprensión profunda de las enseñanzas, no solo memorización.`,
      response_json_schema: {
        type: "object",
        properties: {
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                options: { type: "array", items: { type: "string" } },
                correct: { type: "number" }
              }
            }
          }
        }
      }
    });
    setQuestions(res.questions);
    setGenerating(false);
  };

  const selectAnswer = (qIdx, optIdx) => {
    setAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const submitQuiz = async () => {
    if (!questions) return;
    setLoading(true);
    let correct = 0;
    questions.forEach((q, i) => { if (answers[i] === q.correct) correct++; });
    const pct = Math.round((correct / questions.length) * 100);
    setScore(pct);
    setShowResult(true);

    if (user) {
      await base44.entities.SermonQuizResponse.create({
        sermon_id: sermon.id,
        user_email: user.email,
        score: pct,
        answers: JSON.stringify(answers),
        passed: pct >= 70
      });
      if (pct >= 70) setAlreadyPassed(true);
    }
    setLoading(false);
  };

  const reset = () => {
    setQuestions(null); setCurrent(0); setAnswers({}); setShowResult(false); setScore(0);
  };

  if (alreadyPassed && !questions) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 flex items-center gap-3">
        <Award size={20} className="text-emerald-400" />
        <div>
          <p className="font-sans text-[13px] font-bold text-emerald-300">Cuestionario Aprobado</p>
          <p className="font-sans text-[10px] text-white/40">Ya completaste este cuestionario exitosamente</p>
        </div>
        <button onClick={generateQuiz} className="ml-auto font-sans text-[10px] text-ndfm-gold font-bold hover:underline flex items-center gap-1">
          <RotateCcw size={10} /> Repetir
        </button>
      </div>
    );
  }

  if (!questions) {
    return (
      <button onClick={generateQuiz} disabled={generating}
        className="w-full bg-gradient-to-r from-purple-500/15 to-indigo-500/10 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/40 transition-all text-left group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center shrink-0">
            {generating ? <Loader2 size={18} className="text-purple-400 animate-spin" /> : <Brain size={18} className="text-purple-400" />}
          </div>
          <div>
            <p className="font-sans text-[13px] font-bold text-purple-300 group-hover:text-purple-200 transition-colors">
              {generating ? "Generando cuestionario..." : "Pon a Prueba Tu Comprensión"}
            </p>
            <p className="font-sans text-[10px] text-white/40">5 preguntas · Gana insignia al aprobar (70%+)</p>
          </div>
          {!generating && <Sparkles size={16} className="text-purple-400/40 ml-auto" />}
        </div>
      </button>
    );
  }

  if (showResult) {
    const passed = score >= 70;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className={`border rounded-2xl p-6 text-center ${passed ? "bg-emerald-500/10 border-emerald-500/20" : "bg-red-500/10 border-red-500/20"}`}
      >
        {passed ? <Award size={40} className="text-emerald-400 mx-auto mb-3" /> : <XCircle size={40} className="text-red-400 mx-auto mb-3" />}
        <p className={`font-serif font-bold text-[22px] mb-1 ${passed ? "text-emerald-300" : "text-red-300"}`}>{score}%</p>
        <p className="font-sans text-[13px] text-white/50 mb-4">{passed ? "¡Aprobado! Has demostrado comprensión de esta enseñanza." : "No alcanzaste el 70%. Repasa el material e intenta de nuevo."}</p>
        <button onClick={reset} className="font-sans text-[11px] font-bold text-ndfm-gold hover:underline flex items-center gap-1 mx-auto">
          <RotateCcw size={12} /> {passed ? "Repetir" : "Intentar de Nuevo"}
        </button>
      </motion.div>
    );
  }

  const q = questions[current];

  return (
    <div className="bg-ndfm-surface border border-purple-500/15 rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain size={14} className="text-purple-400" />
          <span className="font-sans text-[10px] font-bold text-purple-400 uppercase tracking-wider">Cuestionario</span>
        </div>
        <span className="font-sans text-[10px] text-white/30">{current + 1} / {questions.length}</span>
      </div>

      <div className="w-full bg-white/5 rounded-full h-1 mb-5">
        <div className="bg-purple-500 h-1 rounded-full transition-all" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <p className="font-serif text-white text-[15px] font-bold mb-4 leading-relaxed">{q.question}</p>
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <button key={i} onClick={() => selectAnswer(current, i)}
                className={`w-full text-left px-4 py-3 rounded-xl font-sans text-[12px] border transition-all ${
                  answers[current] === i
                    ? "bg-purple-500/20 border-purple-500/40 text-purple-200"
                    : "bg-white/[0.03] border-white/[0.06] text-white/60 hover:border-white/15 hover:text-white/80"
                }`}
              >
                <span className="font-bold mr-2 text-white/30">{["A", "B", "C", "D"][i]}.</span> {opt}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-5">
        <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}
          className="font-sans text-[11px] font-bold text-white/30 hover:text-white disabled:opacity-20"
        >← Anterior</button>
        {current < questions.length - 1 ? (
          <button onClick={() => setCurrent(current + 1)} disabled={answers[current] === undefined}
            className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light disabled:opacity-30"
          >Siguiente →</button>
        ) : (
          <button onClick={submitQuiz} disabled={Object.keys(answers).length < questions.length || loading}
            className="bg-purple-500 text-white font-sans font-bold text-[11px] px-5 py-2 rounded-xl hover:bg-purple-400 disabled:opacity-30 transition-all"
          >{loading ? "..." : "Enviar Respuestas"}</button>
        )}
      </div>
    </div>
  );
}