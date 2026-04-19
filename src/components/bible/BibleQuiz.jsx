import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle2, XCircle, Trophy, RotateCcw, ChevronDown, Sparkles, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BibleQuiz({ bookName, chapter, isDark, bgCard }) {
  const [open, setOpen] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const generateQuiz = async () => {
    if (quiz) { setOpen(!open); return; }
    setLoading(true);
    setOpen(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Genera un quiz bíblico de 5 preguntas sobre ${bookName} capítulo ${chapter}. Cada pregunta debe tener 4 opciones (A, B, C, D) y una respuesta correcta. Las preguntas deben ser sobre el contenido del capítulo. Responde en español.`,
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
                  correct: { type: "number" },
                  explanation: { type: "string" }
                },
                required: ["question", "options", "correct"]
              }
            }
          }
        }
      });
      setQuiz(res);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleAnswer = (qIdx, aIdx) => {
    if (answers[qIdx] !== undefined) return;
    setAnswers({ ...answers, [qIdx]: aIdx });
  };

  const score = quiz ? quiz.questions.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0) : 0;
  const allAnswered = quiz && Object.keys(answers).length === quiz.questions.length;

  const reset = () => {
    setQuiz(null); setCurrent(0); setAnswers({}); setShowResults(false);
    generateQuiz();
  };

  const OPTION_COLORS = [
    { idle: "from-violet-500/10 to-purple-500/5 border-violet-500/20", active: "from-violet-500/25 to-purple-500/15 border-violet-400/40 text-violet-300" },
    { idle: "from-sky-500/10 to-blue-500/5 border-sky-500/20", active: "from-sky-500/25 to-blue-500/15 border-sky-400/40 text-sky-300" },
    { idle: "from-amber-500/10 to-yellow-500/5 border-amber-500/20", active: "from-amber-500/25 to-yellow-500/15 border-amber-400/40 text-amber-300" },
    { idle: "from-rose-500/10 to-pink-500/5 border-rose-500/20", active: "from-rose-500/25 to-pink-500/15 border-rose-400/40 text-rose-300" },
  ];

  return (
    <div className={`rounded-3xl border overflow-hidden transition-colors mb-6 ${isDark ? 'bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border-amber-500/15 shadow-[0_0_25px_rgba(245,158,11,0.06)]' : 'bg-white border-amber-200/40 shadow-lg'}`}>
      <button onClick={generateQuiz} className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/25 to-orange-500/15 border border-amber-400/25 flex items-center justify-center">
            <Brain size={18} className="text-amber-400" />
          </motion.div>
          <div className="text-left">
            <p className={`font-serif font-bold text-[16px] ${isDark ? 'text-white' : 'text-gray-900'}`}>Quiz Bíblico</p>
            <p className={`font-sans text-[11px] ${isDark ? 'text-white/45' : 'text-gray-500'}`}>Pon a prueba lo que leíste en {bookName} {chapter}</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-amber-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="px-6 pb-6">
              {loading && !quiz ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <Loader2 size={28} className="text-amber-400 animate-spin" />
                  <p className={`font-sans text-[12px] ${isDark ? 'text-white/40' : 'text-gray-500'}`}>Generando quiz...</p>
                </div>
              ) : quiz ? (
                <>
                  {!showResults ? (
                    <div className="space-y-4">
                      {/* Progress */}
                      <div className="flex gap-1">
                        {quiz.questions.map((_, i) => (
                          <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${
                            answers[i] !== undefined
                              ? answers[i] === quiz.questions[i].correct ? 'bg-emerald-500' : 'bg-rose-500'
                              : i === current ? 'bg-amber-400' : isDark ? 'bg-white/10' : 'bg-gray-200'
                          }`} />
                        ))}
                      </div>

                      <p className={`font-sans text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                        Pregunta {current + 1} de {quiz.questions.length}
                      </p>

                      <p className={`font-serif text-[16px] font-bold leading-snug ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {quiz.questions[current].question}
                      </p>

                      <div className="space-y-2">
                        {quiz.questions[current].options.map((opt, oi) => {
                          const answered = answers[current] !== undefined;
                          const isCorrect = quiz.questions[current].correct === oi;
                          const isChosen = answers[current] === oi;
                          const oc = OPTION_COLORS[oi % OPTION_COLORS.length];
                          return (
                            <motion.button
                              key={oi}
                              whileTap={!answered ? { scale: 0.97 } : {}}
                              onClick={() => handleAnswer(current, oi)}
                              className={`w-full text-left p-3.5 rounded-xl border font-sans text-[13px] transition-all bg-gradient-to-r ${
                                answered
                                  ? isCorrect ? 'from-emerald-500/20 to-teal-500/10 border-emerald-400/40 text-emerald-300' : isChosen ? 'from-rose-500/20 to-red-500/10 border-rose-400/40 text-rose-300' : `${oc.idle} ${isDark ? 'text-white/40' : 'text-gray-400'}`
                                  : `${oc.idle} ${isDark ? 'text-white/75 hover:shadow-md' : 'text-gray-700 hover:shadow-md'}`
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-[11px] uppercase opacity-60">{String.fromCharCode(65 + oi)}</span>
                                <span className="flex-1">{opt}</span>
                                {answered && isCorrect && <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />}
                                {answered && isChosen && !isCorrect && <XCircle size={16} className="text-rose-400 shrink-0" />}
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>

                      {answers[current] !== undefined && quiz.questions[current].explanation && (
                        <p className={`font-sans text-[12px] italic p-3 rounded-xl ${isDark ? 'bg-white/5 text-white/60' : 'bg-gray-50 text-gray-600'}`}>
                          💡 {quiz.questions[current].explanation}
                        </p>
                      )}

                      <div className="flex gap-2 pt-2">
                        <button disabled={current === 0} onClick={() => setCurrent(c => c - 1)}
                          className={`px-4 py-2 rounded-xl font-sans text-[12px] font-bold border transition-all disabled:opacity-30 ${isDark ? 'border-white/10 text-white/60' : 'border-gray-200 text-gray-500'}`}>
                          ← Anterior
                        </button>
                        {current < quiz.questions.length - 1 ? (
                          <button onClick={() => setCurrent(c => c + 1)}
                            className="flex-1 px-4 py-2 rounded-xl font-sans text-[12px] font-bold bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-400/30 text-amber-400 hover:from-amber-500/25 transition-all">
                            Siguiente →
                          </button>
                        ) : allAnswered ? (
                          <button onClick={() => setShowResults(true)}
                            className="flex-1 px-4 py-2 rounded-xl font-sans text-[12px] font-bold bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark shadow-gold hover:shadow-gold-lg transition-all">
                            <Trophy size={14} className="inline mr-1" /> Ver Resultados
                          </button>
                        ) : (
                          <span className={`flex-1 text-center py-2 font-sans text-[11px] ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Responde todas para ver resultados</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-4">
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                        <Trophy size={40} className={`mx-auto ${score >= 4 ? 'text-ndfm-gold' : score >= 3 ? 'text-amber-400' : 'text-sky-400'}`} />
                      </motion.div>
                      <p className={`font-serif font-black text-[28px] ${score >= 4 ? 'text-ndfm-gold' : score >= 3 ? 'text-amber-400' : 'text-sky-400'}`}>
                        {score}/{quiz.questions.length}
                      </p>
                      <p className={`font-sans text-[14px] font-bold ${isDark ? 'text-white/80' : 'text-gray-700'}`}>
                        {score === 5 ? "¡Perfecto! 🎉 Conoces bien este capítulo" : score >= 3 ? "¡Muy bien! Sigue estudiando 📖" : "Sigue leyendo para mejorar 💪"}
                      </p>
                      <button onClick={reset} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-400/30 text-amber-400 font-sans text-[12px] font-bold hover:from-amber-500/25 transition-all">
                        <RotateCcw size={14} /> Nuevo Quiz
                      </button>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}