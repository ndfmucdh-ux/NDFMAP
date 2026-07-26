import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { HelpCircle, Send, CheckCircle2, Clock, MessageSquare } from "lucide-react";

export default function ClaseQA({ claseId, claseTitle }) {
  const { user, navigateToLogin } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const loadQuestions = () => {
    base44.entities.ClasePregunta.filter({ clase_id: claseId }, "-created_date", 50)
      .then(setQuestions).catch(() => {});
  };

  useEffect(() => {
    loadQuestions();
    const unsub = base44.entities.ClasePregunta.subscribe((event) => {
      if (event.data?.clase_id === claseId || event.type === "delete") {
        loadQuestions();
      }
    });
    return unsub;
  }, [claseId]);

  const handleSubmit = async () => {
    if (!text.trim() || !user) return;
    setSending(true);
    await base44.entities.ClasePregunta.create({
      clase_id: claseId,
      clase_title: claseTitle || "",
      user_email: user.email,
      user_name: user.full_name || user.email.split("@")[0],
      question: text.trim(),
      status: "pending",
    });
    setText("");
    setSending(false);
  };

  const answered = questions.filter(q => q.status === "answered");
  const pending = questions.filter(q => q.status === "pending");

  return (
    <div className="border-t border-white/8 px-6 md:px-10 py-6">
      <h4 className="font-sans font-bold text-white/90 text-[14px] flex items-center gap-2 mb-4">
        <HelpCircle size={16} className="text-ndfm-gold" />
        Preguntas y Respuestas ({questions.length})
      </h4>

      {!user && (
        <button
          onClick={() => navigateToLogin()}
          className="w-full mb-5 flex items-center justify-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[12px] font-bold py-3 rounded-xl hover:bg-ndfm-gold/20 transition-colors"
        >
          <HelpCircle size={14} /> Inicia sesión para hacer una pregunta
        </button>
      )}
      {user && (
        <div className="flex gap-3 mb-5">
          <div className="flex-1 flex gap-2">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              placeholder="Haz una pregunta al líder..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-[13px] text-white placeholder:text-white/30 focus:border-ndfm-gold/50 outline-none font-sans"
            />
            <button
              onClick={handleSubmit}
              disabled={!text.trim() || sending}
              className="px-4 py-2.5 rounded-xl bg-ndfm-gold/20 text-ndfm-gold font-sans text-[12px] font-bold hover:bg-ndfm-gold/30 disabled:opacity-30 transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Send size={14} /> Enviar
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {questions.length === 0 && (
          <p className="text-center text-white/25 font-sans text-[12px] py-4">Aún no hay preguntas</p>
        )}

        {answered.map(q => (
          <div key={q.id} className="bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white/60 font-sans font-bold text-[10px]">
                {(q.user_name || "?")[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-sans text-[12px] font-bold text-white/70">{q.user_name}</span>
                  <span className="font-sans text-[10px] text-white/25">{new Date(q.created_date).toLocaleDateString()}</span>
                </div>
                <p className="font-sans text-[13px] text-white/60 leading-relaxed">{q.question}</p>
              </div>
            </div>
            <div className="ml-10 bg-ndfm-gold/8 border-l-3 border-ndfm-gold rounded-lg p-3" style={{ borderLeft: "3px solid rgba(209,171,92,0.5)" }}>
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle2 size={12} className="text-emerald-400" />
                <span className="font-sans text-[10px] font-bold text-emerald-400">Respondido por {q.answered_by}</span>
              </div>
              <p className="font-sans text-[13px] text-white/75 leading-relaxed">{q.answer}</p>
            </div>
          </div>
        ))}

        {pending.map(q => (
          <div key={q.id} className="bg-white/3 border border-white/8 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white/60 font-sans font-bold text-[10px]">
                {(q.user_name || "?")[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-sans text-[12px] font-bold text-white/70">{q.user_name}</span>
                  <span className="font-sans text-[10px] text-white/25">{new Date(q.created_date).toLocaleDateString()}</span>
                </div>
                <p className="font-sans text-[13px] text-white/60 leading-relaxed">{q.question}</p>
                <span className="inline-flex items-center gap-1 mt-2 font-sans text-[10px] text-amber-400/70">
                  <Clock size={10} /> Esperando respuesta
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}