import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { HelpCircle, Send, CheckCircle2, Clock, X } from "lucide-react";

export default function QALeaderDashboard({ isOpen, onClose }) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    base44.entities.ClasePregunta.list("-created_date", 100).then(setQuestions).catch(() => {});
    const unsub = base44.entities.ClasePregunta.subscribe(() => {
      base44.entities.ClasePregunta.list("-created_date", 100).then(setQuestions).catch(() => {});
    });
    return unsub;
  }, [isOpen]);

  const handleAnswer = async (q) => {
    const answerText = answers[q.id];
    if (!answerText?.trim()) return;
    setSending(q.id);
    await base44.entities.ClasePregunta.update(q.id, {
      answer: answerText.trim(),
      answered_by: user.full_name || user.email,
      answered_date: new Date().toISOString(),
      status: "answered",
    });
    // Send notification
    await base44.entities.Notificacion.create({
      title: "Tu pregunta fue respondida",
      message: `Un líder respondió tu pregunta en "${q.clase_title || 'Clase de Discipulado'}"`,
      type: "sistema",
      date: new Date().toISOString(),
      user_email: q.user_email,
      sent_by: user.full_name || user.email,
    });
    setAnswers(prev => { const n = {...prev}; delete n[q.id]; return n; });
    setSending(null);
  };

  if (!isOpen) return null;

  const pending = questions.filter(q => q.status === "pending");
  const answered = questions.filter(q => q.status === "answered");

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[700px] max-h-[90vh] overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
            <HelpCircle size={18} className="text-ndfm-gold" /> Panel de Preguntas
          </h3>
          <div className="flex items-center gap-3">
            {pending.length > 0 && (
              <span className="bg-amber-500/20 text-amber-400 font-sans text-[11px] font-bold px-3 py-1 rounded-full">
                {pending.length} pendientes
              </span>
            )}
            <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-4" style={{ maxHeight: "calc(90vh - 80px)" }}>
          {pending.length === 0 && answered.length === 0 && (
            <p className="text-center text-white/30 font-sans text-[13px] py-10">No hay preguntas</p>
          )}

          {pending.map(q => (
            <div key={q.id} className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={12} className="text-amber-400" />
                <span className="font-sans text-[11px] font-bold text-amber-400">Pendiente</span>
                <span className="font-sans text-[10px] text-white/30">• {q.clase_title}</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-sans text-[12px] font-bold text-white/70">{q.user_name}</span>
                <span className="font-sans text-[10px] text-white/25">{new Date(q.created_date).toLocaleDateString()}</span>
              </div>
              <p className="font-sans text-[13px] text-white/70 leading-relaxed mb-3">{q.question}</p>
              <div className="flex gap-2">
                <input
                  value={answers[q.id] || ""}
                  onChange={e => setAnswers(prev => ({...prev, [q.id]: e.target.value}))}
                  onKeyDown={e => e.key === "Enter" && handleAnswer(q)}
                  placeholder="Escribe tu respuesta..."
                  className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-[12px] text-white placeholder:text-white/30 focus:border-ndfm-gold/50 outline-none font-sans"
                />
                <button
                  onClick={() => handleAnswer(q)}
                  disabled={!answers[q.id]?.trim() || sending === q.id}
                  className="px-4 py-2 bg-ndfm-gold text-ndfm-dark font-sans text-[11px] font-bold rounded-lg hover:bg-ndfm-gold-light disabled:opacity-30 flex items-center gap-1"
                >
                  {sending === q.id ? <div className="w-3 h-3 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={12} /> Responder</>}
                </button>
              </div>
            </div>
          ))}

          {answered.length > 0 && (
            <div className="pt-4 border-t border-white/8">
              <h4 className="font-sans text-[11px] font-bold text-white/30 uppercase tracking-wider mb-3">Respondidas ({answered.length})</h4>
              {answered.slice(0, 20).map(q => (
                <div key={q.id} className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 mb-2">
                  <p className="font-sans text-[11px] text-white/40 mb-1">{q.user_name} • {q.clase_title}</p>
                  <p className="font-sans text-[12px] text-white/60 mb-1">{q.question}</p>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 size={10} className="text-emerald-400" />
                    <p className="font-sans text-[11px] text-emerald-400/80">{q.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}