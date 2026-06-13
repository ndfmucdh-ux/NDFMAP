import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Brain, CheckCircle, XCircle, X, Trophy, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const QUIZ_DATA = {
  h1: [
    { q: "¿Qué significa 'nacer de nuevo' según Juan 3?", options: ["Cambiar de religión","Una realidad espiritual donde recibimos vida de Dios","Un ritual del bautismo","Empezar una nueva carrera"], correct: 1 },
    { q: "¿Cuál es el versículo clave de esta clase?", options: ["Juan 3:16","Romanos 10:9","2 Corintios 5:17","Efesios 2:10"], correct: 2 },
    { q: "¿Qué deposita el Padre dentro de nosotros al nacer de nuevo?", options: ["Reglas religiosas","Su vida por medio del Espíritu Santo","Solo perdón","Un libro de oraciones"], correct: 1 },
  ],
  h2: [
    { q: "Según Hebreos 11:1, ¿qué es la fe?", options: ["Un sentimiento","La certeza de lo que se espera","Una tradición","Una emoción pasajera"], correct: 1 },
    { q: "¿Por dónde viene la fe según Romanos 10:17?", options: ["Por la vista","Por los milagros","Por el oír la Palabra","Por la experiencia"], correct: 2 },
    { q: "¿Qué dijo Jesús sobre la fe como un grano de mostaza?", options: ["No es suficiente","Puede mover montañas","Es insignificante","Solo funciona en el templo"], correct: 1 },
  ],
  h3: [
    { q: "¿Quién define tu verdadera identidad?", options: ["Tu pasado","Las opiniones de otros","El Padre","Tu profesión"], correct: 2 },
    { q: "¿Qué dice 1 Pedro 2:9 que somos?", options: ["Solo pecadores","Linaje escogido, real sacerdocio","Personas comunes","Trabajadores del templo"], correct: 1 },
    { q: "¿Según Gálatas 4:7, ya no somos esclavos sino qué?", options: ["Siervos","Hijos y herederos","Amigos","Visitantes"], correct: 1 },
  ],
  h4: [
    { q: "¿Qué busca el Padre según Juan 4:23-24?", options: ["Canciones bonitas","Adoradores verdaderos","Rituales perfectos","Ofrendas grandes"], correct: 1 },
    { q: "¿Qué es el culto racional según Romanos 12:1?", options: ["Cantar himnos","Presentar nuestros cuerpos como sacrificio vivo","Asistir a la iglesia","Dar diezmo"], correct: 1 },
    { q: "¿La adoración se limita al templo?", options: ["Sí, solo en la iglesia","No, es un estilo de vida","Solo los domingos","Solo cuando cantamos"], correct: 1 },
  ],
  h5: [
    { q: "¿Qué nos enseña Filipenses 4:6-7?", options: ["No orar","Orar por nada","No afanarnos sino presentar peticiones al Padre","Orar solo en emergencias"], correct: 2 },
    { q: "¿Cómo enseñó Jesús a orar?", options: ["Con fórmulas","Diciendo 'Padre nuestro' — relacional","Repitiendo mantras","Solo en el templo"], correct: 1 },
    { q: "¿Qué dice Santiago 5:16 sobre la oración?", options: ["Es inútil","La oración eficaz del justo puede mucho","Solo los pastores deben orar","Es opcional"], correct: 1 },
  ],
  h6: [
    { q: "¿Por qué es importante la comunión con otros creyentes?", options: ["Para socializar","Es vital para el crecimiento espiritual","Es opcional","Solo para hacer amigos"], correct: 1 },
    { q: "¿Qué dice Eclesiastés 4:12?", options: ["Es mejor estar solo","Cordón de tres dobleces no se rompe","No necesitas a nadie","La iglesia es un edificio"], correct: 1 },
    { q: "¿Qué significa ser vulnerable en comunidad?", options: ["Ser débil","Compartir luchas reales con confianza","Mostrar errores al público","Dejar de ser cristiano"], correct: 1 },
  ],
};

// Generate fallback questions for classes without specific quizzes
const DEFAULT_QUIZ = [
  { q: "¿Cuál fue el punto principal de esta clase?", options: ["Religión","Relación con el Padre","Rituales","Tradiciones"], correct: 1 },
  { q: "¿Qué acción práctica piensas implementar esta semana?", options: ["Ninguna","Orar y meditar en lo aprendido","Olvidar la clase","Criticar a otros"], correct: 1 },
  { q: "¿Qué versículo fue más significativo para ti?", options: ["No recuerdo ninguno","El versículo clave de la clase","No hubo versículos","No me gustan los versículos"], correct: 1 },
];

export default function CasaQuizModal({ casa, user, claseRef, onClose, onComplete }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [saving, setSaving] = useState(false);

  const questions = QUIZ_DATA[claseRef.id] || DEFAULT_QUIZ;
  const q = questions[currentQ];

  const handleAnswer = (idx) => {
    setSelected(idx);
    const isCorrect = idx === q.correct;
    setTimeout(() => {
      const newAnswers = [...answers, { q: q.q, a: q.options[idx], correct: isCorrect }];
      setAnswers(newAnswers);
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
        setSelected(null);
      } else {
        setShowResult(true);
      }
    }, 800);
  };

  const score = Math.round((answers.filter(a => a.correct).length / questions.length) * 100);

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.entities.CasaQuizResponse.create({
        casa_id: casa.id,
        clase_id: claseRef.id,
        clase_title: claseRef.title,
        user_email: user.email,
        user_name: user.full_name || "Miembro",
        score,
        answers,
        completed_date: new Date().toISOString(),
      });
      onComplete();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar el resultado. Intenta de nuevo.");
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-ndfm-surface border border-purple-500/30 rounded-3xl p-6 w-full max-w-[500px] shadow-2xl" onClick={e => e.stopPropagation()}>

        {!showResult ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="font-sans text-[10px] text-purple-400 uppercase tracking-wider font-bold">Quiz Interactivo</p>
                <h3 className="font-serif font-bold text-white text-[18px]">{claseRef.title}</h3>
              </div>
              <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>

            {/* Progress */}
            <div className="flex gap-1 mb-6">
              {questions.map((_, i) => (
                <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${i < currentQ ? "bg-green-400" : i === currentQ ? "bg-purple-400" : "bg-white/10"}`} />
              ))}
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <p className="font-sans text-[10px] text-white/30 mb-2">Pregunta {currentQ + 1} de {questions.length}</p>
                <p className="font-serif font-bold text-white text-[17px] mb-6 leading-relaxed">{q.q}</p>

                <div className="space-y-2.5">
                  {q.options.map((opt, i) => {
                    const isSelected = selected === i;
                    const isCorrect = i === q.correct;
                    const showFeedback = selected !== null;
                    let style = "bg-white/5 border-white/10 text-white/70 hover:border-purple-500/50 hover:bg-purple-500/10";
                    if (showFeedback && isSelected && isCorrect) style = "bg-green-500/20 border-green-500/50 text-green-400";
                    else if (showFeedback && isSelected && !isCorrect) style = "bg-red-500/20 border-red-500/50 text-red-400";
                    else if (showFeedback && isCorrect) style = "bg-green-500/10 border-green-500/30 text-green-400/70";

                    return (
                      <motion.button key={i} onClick={() => selected === null && handleAnswer(i)} disabled={selected !== null}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border font-sans text-[13px] font-medium transition-all flex items-center gap-3 ${style}`}>
                        <span className="w-7 h-7 rounded-full border border-current/30 flex items-center justify-center text-[11px] font-bold shrink-0">
                          {showFeedback && isSelected ? (isCorrect ? <CheckCircle size={14} /> : <XCircle size={14} />) : String.fromCharCode(65 + i)}
                        </span>
                        {opt}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </>
        ) : (
          /* Results */
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
            <div className="mb-6">
              {score >= 70 ? <Sparkles size={48} className="text-ndfm-gold mx-auto mb-3" /> : <Brain size={48} className="text-purple-400 mx-auto mb-3" />}
              <h3 className="font-serif font-bold text-white text-[24px]">{score >= 70 ? "¡Excelente!" : "Sigue Aprendiendo"}</h3>
              <p className="font-sans text-white/50 text-[13px]">{claseRef.title}</p>
            </div>

            <div className="w-32 h-32 mx-auto mb-6 relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                <motion.circle cx="50" cy="50" r="42" fill="none" stroke={score >= 70 ? "#D1AB5C" : "#A855F7"} strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={264} initial={{ strokeDashoffset: 264 }} animate={{ strokeDashoffset: 264 - (264 * score / 100) }} transition={{ duration: 1.5 }} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-serif font-black text-white text-[32px]">{score}%</span>
              </div>
            </div>

            <div className="flex justify-center gap-3 mb-6">
              {answers.map((a, i) => (
                <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center ${a.correct ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                  {a.correct ? <CheckCircle size={14} /> : <XCircle size={14} />}
                </div>
              ))}
            </div>

            <p className="font-sans text-white/40 text-[12px] mb-6">{answers.filter(a => a.correct).length} de {questions.length} correctas</p>

            <button onClick={handleSave} disabled={saving} className="w-full py-3.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] rounded-xl shadow-gold disabled:opacity-40">
              {saving ? "Guardando..." : "Guardar Resultado"}
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}