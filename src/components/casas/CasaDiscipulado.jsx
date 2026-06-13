import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BookOpen, Plus, Check, Trophy, ChevronRight, Brain, X } from "lucide-react";
import { toast } from "sonner";
import CasaQuizModal from "./CasaQuizModal";

const HARDCODED_CLASSES = [
  { id: "h1", level: "Fundamentos", title: "Nueva Vida en Cristo" },
  { id: "h2", level: "Fundamentos", title: "La Fe que Agrada al Padre" },
  { id: "h3", level: "Fundamentos", title: "Identidad en Cristo" },
  { id: "h4", level: "Crecimiento", title: "Adoración: El Estilo de Vida del Hijo" },
  { id: "h5", level: "Crecimiento", title: "Aprendiendo a Orar" },
  { id: "h6", level: "Crecimiento", title: "Comunión: Vivir en Familia" },
  { id: "h7", level: "Intermedio", title: "Sanidad Interior y Física" },
  { id: "h8", level: "Intermedio", title: "Milagros y lo Sobrenatural" },
  { id: "h9", level: "Intermedio", title: "El Espíritu Santo: Tu Compañero" },
  { id: "h10", level: "Avanzado", title: "La Cruz: El Centro de Todo" },
  { id: "h11", level: "Avanzado", title: "Jesús: Nuestro Salvador" },
  { id: "h12", level: "Avanzado", title: "El Propósito del Padre para Tu Vida" },
];

const LEVEL_COLORS = {
  Fundamentos: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Crecimiento: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  Intermedio: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Avanzado: "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

export default function CasaDiscipulado({ casa, user }) {
  const [scheduledClasses, setScheduledClasses] = useState([]);
  const [quizResponses, setQuizResponses] = useState([]);
  const [showSchedule, setShowSchedule] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({ date: "", time: casa.time || "19:00" });
  const [saving, setSaving] = useState(false);
  const [quizClass, setQuizClass] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.CasaClase.filter({ casa_id: casa.id }, "-date", 200),
      base44.entities.CasaQuizResponse.filter({ casa_id: casa.id }, "-completed_date", 500),
    ]).then(([cls, qr]) => {
      setScheduledClasses(cls);
      setQuizResponses(qr);
      setLoading(false);
    });
  }, [casa.id]);

  const handleScheduleClass = async (claseRef) => {
    setSaving(true);
    try {
      await base44.entities.CasaClase.create({
        casa_id: casa.id,
        title: claseRef.title,
        date: scheduleForm.date,
        time: scheduleForm.time,
        topic: `Discipulado: ${claseRef.level}`,
        description: `Clase de discipulado: ${claseRef.title}`,
      });
      setShowSchedule(null);
      setScheduleForm({ date: "", time: casa.time || "19:00" });
      const fresh = await base44.entities.CasaClase.filter({ casa_id: casa.id }, "-date", 200);
      setScheduledClasses(fresh);
    } catch (e) {
      console.error(e);
      toast.error("No se pudo programar la clase. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const getClassStats = (claseId) => {
    const responses = quizResponses.filter(r => r.clase_id === claseId);
    const avgScore = responses.length > 0 ? Math.round(responses.reduce((s, r) => s + r.score, 0) / responses.length) : 0;
    return { count: responses.length, avgScore };
  };

  const isScheduled = (claseId) => scheduledClasses.some(c => c.title?.includes(HARDCODED_CLASSES.find(h => h.id === claseId)?.title));

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-white text-[18px]">Clases de Discipulado</h3>
        <a href="/clases-discipulado" target="_blank" className="text-ndfm-gold font-sans text-[11px] font-bold hover:underline">Ver contenido completo →</a>
      </div>

      <p className="font-sans text-[12px] text-white/40 mb-6">Programa las clases del curriculum de discipulado de NDFM. Los miembros completarán quizzes interactivos después de cada clase.</p>

      {/* Class curriculum grid */}
      <div className="space-y-2">
        {HARDCODED_CLASSES.map(cls => {
          const stats = getClassStats(cls.id);
          const scheduled = isScheduled(cls.id);
          return (
            <div key={cls.id} className="bg-ndfm-surface border border-white/8 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center shrink-0">
                <BookOpen size={16} className="text-ndfm-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="font-sans font-bold text-white text-[13px] truncate">{cls.title}</h4>
                  <span className={`font-sans text-[8px] font-bold px-2 py-0.5 rounded-full border ${LEVEL_COLORS[cls.level]}`}>{cls.level}</span>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-sans text-white/30">
                  {stats.count > 0 && <span className="flex items-center gap-1"><Brain size={9} /> {stats.count} quizzes · Prom: {stats.avgScore}%</span>}
                  {scheduled && <span className="text-green-400 flex items-center gap-1"><Check size={9} /> Programada</span>}
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button onClick={() => setQuizClass(cls)} className="px-2.5 py-1.5 rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/30 font-sans text-[9px] font-bold hover:bg-purple-500 hover:text-white transition-colors">
                  <Brain size={10} className="inline mr-1" />Quiz
                </button>
                <button onClick={() => setShowSchedule(cls)} className="px-2.5 py-1.5 rounded-lg bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/30 font-sans text-[9px] font-bold hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors">
                  <Plus size={10} className="inline mr-1" />Programar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leader insights */}
      {quizResponses.length > 0 && (
        <div className="mt-6 bg-purple-500/5 border border-purple-500/20 rounded-2xl p-5">
          <h4 className="font-serif font-bold text-purple-300 text-[15px] mb-3 flex items-center gap-2"><Trophy size={14} /> Resumen de Aprendizaje</h4>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-black/20 rounded-xl p-3">
              <p className="font-serif font-bold text-white text-[22px]">{quizResponses.length}</p>
              <p className="font-sans text-[9px] text-white/40 uppercase">Quizzes Completados</p>
            </div>
            <div className="bg-black/20 rounded-xl p-3">
              <p className="font-serif font-bold text-white text-[22px]">{Math.round(quizResponses.reduce((s, r) => s + r.score, 0) / quizResponses.length)}%</p>
              <p className="font-sans text-[9px] text-white/40 uppercase">Promedio General</p>
            </div>
            <div className="bg-black/20 rounded-xl p-3">
              <p className="font-serif font-bold text-white text-[22px]">{new Set(quizResponses.map(r => r.user_email)).size}</p>
              <p className="font-sans text-[9px] text-white/40 uppercase">Miembros Activos</p>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showSchedule && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowSchedule(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl p-5 w-full max-w-[400px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-serif font-bold text-white text-[16px]">Programar: {showSchedule.title}</h4>
              <button onClick={() => setShowSchedule(null)} className="text-white/40"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <input type="date" value={scheduleForm.date} onChange={e => setScheduleForm({...scheduleForm, date: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input type="time" value={scheduleForm.time} onChange={e => setScheduleForm({...scheduleForm, time: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <button onClick={() => handleScheduleClass(showSchedule)} disabled={saving || !scheduleForm.date} className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl disabled:opacity-40">{saving ? "Guardando..." : "Programar Clase"}</button>
            </div>
          </div>
        </div>
      )}

      {quizClass && (
        <CasaQuizModal
          casa={casa}
          user={user}
          claseRef={quizClass}
          onClose={() => setQuizClass(null)}
          onComplete={() => {
            base44.entities.CasaQuizResponse.filter({ casa_id: casa.id }, "-completed_date", 500).then(setQuizResponses);
            setQuizClass(null);
          }}
        />
      )}
    </div>
  );
}