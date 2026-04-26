import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { BookOpen, Trophy, Check, X, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";

export default function DailyBibleQuiz() {
  const { user } = useAuth();
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [alreadyAnswered, setAlreadyAnswered] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const today = format(new Date(), "yyyy-MM-dd");

  useEffect(() => { loadQuestion(); }, [user]);

  const loadQuestion = async () => {
    setLoading(true);
    const questions = await base44.entities.DailyBibleQuestion.filter({ date: today }, "-created_date", 1).catch(() => []);
    if (questions.length > 0) {
      setQuestion(questions[0]);
      if (user) {
        const answers = await base44.entities.BibleQuizAnswer.filter({ question_id: questions[0].id, user_email: user.email }, "-created_date", 1).catch(() => []);
        if (answers.length > 0) {
          setAlreadyAnswered(true);
          setSelected(answers[0].selected_index);
          setCorrect(answers[0].correct);
          setAnswered(true);
        }
      }
    } else {
      await generateQuestion();
    }
    setLoading(false);
  };

  const generateQuestion = async () => {
    setGenerating(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Genera UNA pregunta de trivia bíblica en español. Nivel: intermedio. Temática variada (Fe, Gracia, Profecías, Historia, Parábolas, Proverbios). Debes incluir: question (string), options (array de 4 strings), correct_index (número 0-3), theme (string), verse_ref (string).`,
      response_json_schema: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_index: { type: "number" },
          theme: { type: "string" },
          verse_ref: { type: "string" }
        },
        required: ["question", "options", "correct_index"]
      }
    });
    if (!res.question || !res.options) {
      setGenerating(false);
      return;
    }
    const q = await base44.entities.DailyBibleQuestion.create({
      question: res.question, options: res.options, correct_index: res.correct_index,
      theme: res.theme || "", verse_ref: res.verse_ref || "", date: today, xp_reward: 50
    });
    setQuestion(q);
    setGenerating(false);
  };

  const handleAnswer = async (idx) => {
    if (answered || !user) return;
    setSelected(idx);
    const isCorrect = idx === question.correct_index;
    setCorrect(isCorrect);
    setAnswered(true);
    await base44.entities.BibleQuizAnswer.create({
      question_id: question.id, user_email: user.email,
      selected_index: idx, correct: isCorrect,
      xp_awarded: isCorrect ? (question.xp_reward || 50) : 10, date: today
    });
  };

  if (loading) return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 flex items-center justify-center">
      <div className="w-5 h-5 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
    </div>
  );
  if (generating) return (
    <div className="bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-2xl p-4 text-center">
      <Loader2 size={20} className="text-purple-400 animate-spin mx-auto mb-2" />
      <p className="font-sans text-[12px] text-purple-300">Generando pregunta del día…</p>
    </div>
  );
  if (!question) return null;

  return (
    <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl overflow-hidden">
      {/* Collapsed header — always visible */}
      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/[0.02] transition-colors">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ndfm-gold/20 to-amber-600/10 flex items-center justify-center shrink-0">
          <BookOpen size={16} className="text-ndfm-gold" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-sans text-[11px] font-bold text-ndfm-gold">Pregunta Bíblica del Día</span>
            {alreadyAnswered && (
              <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${correct ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"}`}>
                {correct ? "✓ Correcto" : "Contestada"}
              </span>
            )}
          </div>
          <p className="font-sans text-[11px] text-white/40 truncate mt-0.5">{question.question}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Trophy size={10} /> +{question.xp_reward || 50}
          </span>
          {expanded ? <ChevronUp size={16} className="text-white/30" /> : <ChevronDown size={16} className="text-white/30" />}
        </div>
      </button>

      {/* Expandable content */}
      {expanded && (
        <div className="border-t border-white/5">
          <div className="px-4 pt-3 pb-2">
            <h3 className="font-serif font-bold text-white text-[15px] leading-snug">{question.question}</h3>
            {question.theme && <span className="inline-block mt-1.5 font-sans text-[9px] font-bold text-white/25 bg-white/5 px-2 py-0.5 rounded-full">Tema: {question.theme}</span>}
          </div>
          <div className="px-4 pb-3 space-y-1.5">
            {(question.options || []).map((opt, idx) => {
              let style = "bg-white/[0.03] border-white/8 hover:border-ndfm-gold/30";
              if (answered) {
                if (idx === question.correct_index) style = "bg-emerald-500/15 border-emerald-500/40";
                else if (idx === selected && !correct) style = "bg-red-500/15 border-red-500/40";
                else style = "bg-white/[0.02] border-white/5 opacity-50";
              }
              return (
                <button key={idx} onClick={() => handleAnswer(idx)} disabled={answered || !user}
                  className={`w-full text-left flex items-center gap-2.5 p-3 rounded-xl border transition-all ${style}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-sans text-[10px] font-bold ${
                    answered && idx === question.correct_index ? "bg-emerald-500 text-white" :
                    answered && idx === selected && !correct ? "bg-red-500 text-white" :
                    "bg-white/10 text-white/40"
                  }`}>
                    {answered && idx === question.correct_index ? <Check size={12} /> :
                     answered && idx === selected && !correct ? <X size={12} /> :
                     String.fromCharCode(65 + idx)}
                  </span>
                  <span className="font-sans text-[12px] text-white/70">{opt}</span>
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="px-4 pb-4">
              <div className={`p-2.5 rounded-xl ${correct ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-amber-500/10 border border-amber-500/20"}`}>
                <p className={`font-sans text-[11px] font-bold ${correct ? "text-emerald-400" : "text-amber-400"}`}>
                  {correct ? `¡Correcto! +${question.xp_reward || 50} XP 🎉` : `+10 XP por participar 📖`}
                </p>
                {question.verse_ref && <p className="font-sans text-[10px] text-white/40 mt-0.5">📖 {question.verse_ref}</p>}
              </div>
            </div>
          )}

          {!user && (
            <div className="px-4 pb-4">
              <button onClick={() => base44.auth.redirectToLogin(window.location.href)}
                className="w-full bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[11px] py-2 rounded-xl hover:bg-ndfm-gold/20 transition-all">
                Inicia sesión para responder
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}