import { useState } from "react";
import { X, Send, Star, ChevronLeft, ChevronRight } from "lucide-react";

export default function EncuestaFormModal({ encuesta, onClose, onSubmit }) {
  const questions = encuesta.questions || [];
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState(questions.map(() => ({ question_index: 0, answer: "" })));
  const [submitting, setSubmitting] = useState(false);

  const q = questions[currentQ];
  const isLast = currentQ === questions.length - 1;
  const canProceed = answers[currentQ]?.answer?.trim();

  const setAnswer = (val) => {
    const updated = [...answers];
    updated[currentQ] = { question_index: currentQ, answer: val };
    setAnswers(updated);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    await onSubmit(encuesta, answers.filter(a => a.answer));
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[500px] shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-ndfm-gold/20 to-transparent p-5 border-b border-white/10">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-sans text-[10px] text-ndfm-gold font-bold uppercase tracking-wider mb-1">{encuesta.category}</p>
              <h3 className="font-serif font-bold text-white text-[18px]">{encuesta.title}</h3>
            </div>
            <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10"><X size={18} /></button>
          </div>
          {/* Progress bar */}
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-ndfm-gold rounded-full transition-all duration-300" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
            </div>
            <span className="font-sans text-[11px] text-white/40 shrink-0">{currentQ + 1}/{questions.length}</span>
          </div>
        </div>

        {/* Question */}
        <div className="p-6 min-h-[280px] flex flex-col">
          {q && (
            <div className="flex-1">
              <h4 className="font-serif font-bold text-white text-[16px] mb-6">{q.text}</h4>

              {q.type === "opcion_multiple" && (
                <div className="space-y-2">
                  {(q.options || []).map((opt, i) => (
                    <button key={i} onClick={() => setAnswer(opt)}
                      className={`w-full text-left px-4 py-3 rounded-xl border font-sans text-[13px] transition-all ${answers[currentQ]?.answer === opt ? 'bg-ndfm-gold/15 border-ndfm-gold/50 text-ndfm-gold' : 'bg-white/5 border-white/10 text-white/70 hover:border-white/25'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {q.type === "escala" && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} onClick={() => setAnswer(String(n))}
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${answers[currentQ]?.answer === String(n) ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold scale-110' : 'bg-white/5 border-white/10 text-white/60 hover:border-ndfm-gold/30'}`}>
                      <Star size={18} className={answers[currentQ]?.answer === String(n) ? 'fill-ndfm-dark' : ''} />
                    </button>
                  ))}
                </div>
              )}

              {q.type === "texto_libre" && (
                <textarea
                  value={answers[currentQ]?.answer || ""}
                  onChange={e => setAnswer(e.target.value)}
                  rows={4}
                  placeholder="Escribe tu respuesta aquí..."
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none resize-none"
                />
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
            <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}
              className="flex items-center gap-1 font-sans text-[12px] font-bold text-white/40 hover:text-white disabled:opacity-30 transition-colors">
              <ChevronLeft size={16} /> Anterior
            </button>

            {isLast ? (
              <button onClick={handleSubmit} disabled={!canProceed || submitting}
                className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                {submitting ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Send size={14} />}
                Enviar
              </button>
            ) : (
              <button onClick={() => setCurrentQ(currentQ + 1)} disabled={!canProceed}
                className="flex items-center gap-1 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light disabled:opacity-30 transition-colors">
                Siguiente <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}