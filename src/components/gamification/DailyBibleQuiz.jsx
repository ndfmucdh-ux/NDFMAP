import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { BookOpen, Trophy, Check, X, Loader2, Sparkles } from "lucide-react";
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

  const today = format(new Date(), "yyyy-MM-dd");

  useEffect(() => {
    loadQuestion();
  }, [user]);

  const loadQuestion = async () => {
    setLoading(true);
    // Check for today's question
    const questions = await base44.entities.DailyBibleQuestion.filter({ date: today }, "-created_date", 1).catch(() => []);
    
    if (questions.length > 0) {
      setQuestion(questions[0]);
      // Check if user already answered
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
      // Auto-generate today's question with AI
      await generateQuestion();
    }
    setLoading(false);
  };

  const generateQuestion = async () => {
    setGenerating(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Genera UNA pregunta de trivia bíblica en español. Nivel: intermedio. Temática variada (Fe, Gracia, Profecías, Historia, Parábolas, Proverbios).

Devuelve JSON:`,
      response_json_schema: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_index: { type: "number" },
          theme: { type: "string" },
          verse_ref: { type: "string" }
        }
      }
    });
    
    const q = await base44.entities.DailyBibleQuestion.create({
      question: res.question,
      options: res.options,
      correct_index: res.correct_index,
      theme: res.theme,
      verse_ref: res.verse_ref,
      date: today,
      xp_reward: 50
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
      question_id: question.id,
      user_email: user.email,
      selected_index: idx,
      correct: isCorrect,
      xp_awarded: isCorrect ? (question.xp_reward || 50) : 10,
      date: today
    });
  };

  if (loading) return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6 flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
    </div>
  );

  if (generating) return (
    <div className="bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-2xl p-6 text-center">
      <Loader2 size={24} className="text-purple-400 animate-spin mx-auto mb-3" />
      <p className="font-sans text-[13px] text-purple-300">Generando pregunta del día con IA...</p>
    </div>
  );

  if (!question) return null;

  return (
    <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-ndfm-gold/10 to-amber-500/5 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-ndfm-gold" />
            <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider">Pregunta Bíblica del Día</span>
          </div>
          <div className="flex items-center gap-1.5 bg-ndfm-gold/15 px-3 py-1 rounded-full">
            <Trophy size={12} className="text-ndfm-gold" />
            <span className="font-sans text-[10px] font-bold text-ndfm-gold">+{question.xp_reward || 50} XP</span>
          </div>
        </div>
        <h3 className="font-serif font-bold text-white text-[16px] leading-snug">{question.question}</h3>
        {question.theme && <span className="inline-block mt-2 font-sans text-[9px] font-bold text-white/30 bg-white/5 px-2.5 py-1 rounded-full">Tema: {question.theme}</span>}
      </div>
      
      <div className="p-5 space-y-2">
        {(question.options || []).map((opt, idx) => {
          let style = "bg-white/[0.03] border-white/8 hover:border-ndfm-gold/30";
          if (answered) {
            if (idx === question.correct_index) style = "bg-emerald-500/15 border-emerald-500/40";
            else if (idx === selected && !correct) style = "bg-red-500/15 border-red-500/40";
            else style = "bg-white/[0.02] border-white/5 opacity-50";
          }
          return (
            <button key={idx} onClick={() => handleAnswer(idx)} disabled={answered || !user}
              className={`w-full text-left flex items-center gap-3 p-3.5 rounded-xl border transition-all ${style}`}>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-sans text-[11px] font-bold ${
                answered && idx === question.correct_index ? "bg-emerald-500 text-white" :
                answered && idx === selected && !correct ? "bg-red-500 text-white" :
                "bg-white/10 text-white/40"
              }`}>
                {answered && idx === question.correct_index ? <Check size={14} /> :
                 answered && idx === selected && !correct ? <X size={14} /> :
                 String.fromCharCode(65 + idx)}
              </span>
              <span className="font-sans text-[13px] text-white/70">{opt}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={`px-5 pb-5`}>
          <div className={`p-3 rounded-xl ${correct ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-amber-500/10 border border-amber-500/20"}`}>
            <p className={`font-sans text-[12px] font-bold ${correct ? "text-emerald-400" : "text-amber-400"}`}>
              {correct ? `¡Correcto! +${question.xp_reward || 50} XP 🎉` : `Incorrecto. +10 XP por participar 📖`}
            </p>
            {question.verse_ref && <p className="font-sans text-[11px] text-white/40 mt-1">📖 {question.verse_ref}</p>}
          </div>
        </div>
      )}

      {!user && (
        <div className="px-5 pb-5">
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)}
            className="w-full bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[12px] py-2.5 rounded-xl hover:bg-ndfm-gold/20 transition-all">
            Inicia sesión para responder
          </button>
        </div>
      )}
    </div>
  );
}