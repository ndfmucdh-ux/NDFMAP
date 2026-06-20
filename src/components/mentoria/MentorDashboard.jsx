import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Users, Target, BookOpen, Calendar, ChevronRight, Plus, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import MilestoneTracker from "./MilestoneTracker";
import SessionNotes from "./SessionNotes";

const DEFAULT_MILESTONES = [
  { title: "Primera reunión de conocimiento", completed: false },
  { title: "Definir metas espirituales", completed: false },
  { title: "Completar lectura bíblica asignada", completed: false },
  { title: "Compartir testimonio personal", completed: false },
  { title: "Liderar una oración grupal", completed: false },
  { title: "Servir en un ministerio", completed: false },
  { title: "Mentoría completada", completed: false },
];

export default function MentorDashboard({ user, solicitudes, onRefresh }) {
  const [selectedMentee, setSelectedMentee] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("progreso");

  const mySolicitudes = solicitudes.filter(s => s.mentor_email === user.email && s.status === "activa");

  const loadMenteeData = async (sol) => {
    setSelectedMentee(sol);
    const [sess, tks] = await Promise.all([
      base44.entities.MentoriaSesion.filter({ solicitud_id: sol.id }, "-date", 50),
      base44.entities.MentoriaTarea.filter({ solicitud_id: sol.id }, "-created_date", 100)
    ]);
    setSessions(sess);
    setTasks(tks);
  };

  const handleMilestoneToggle = async (index) => {
    if (!selectedMentee) return;
    const milestones = [...(selectedMentee.milestones || DEFAULT_MILESTONES)];
    milestones[index] = { ...milestones[index], completed: !milestones[index].completed, completed_date: !milestones[index].completed ? new Date().toISOString() : "" };
    const completedCount = milestones.filter(m => m.completed).length;
    const progress = Math.round((completedCount / milestones.length) * 100);
    const updated = await base44.entities.MentoriaSolicitud.update(selectedMentee.id, { milestones, progress_percent: progress });
    setSelectedMentee(updated);
    onRefresh();
  };

  const handleAddSession = async (data) => {
    const newSess = await base44.entities.MentoriaSesion.create({ solicitud_id: selectedMentee.id, mentor_email: selectedMentee.mentor_email || user.email, mentee_email: selectedMentee.user_email || "", ...data });
    setSessions([newSess, ...sessions]);
  };

  if (mySolicitudes.length === 0) {
    return (
      <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-10 text-center">
        <Users size={48} className="text-white/15 mx-auto mb-4" />
        <h3 className="font-serif font-bold text-white text-[20px] mb-2">Sin Mentoreados</h3>
        <p className="font-sans text-[13px] text-white/40">Aún no tienes procesos de mentoría activos.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
          <TrendingUp size={18} className="text-white" />
        </div>
        <div>
          <h2 className="font-serif font-bold text-white text-[22px]">Dashboard de Mentor</h2>
          <p className="font-sans text-[11px] text-white/40">{mySolicitudes.length} mentoreados activos</p>
        </div>
      </div>

      {/* Mentee Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {mySolicitudes.map(sol => {
          const progress = sol.progress_percent || 0;
          const isSelected = selectedMentee?.id === sol.id;
          return (
            <button key={sol.id} onClick={() => loadMenteeData(sol)}
              className={`text-left p-4 rounded-2xl border transition-all ${isSelected ? 'bg-ndfm-gold/10 border-ndfm-gold/40 shadow-lg' : 'bg-ndfm-surface border-white/8 hover:border-white/20'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center">
                    <span className="font-sans font-bold text-ndfm-gold text-[14px]">{(sol.user_name || "M")[0]}</span>
                  </div>
                  <div>
                    <p className="font-sans font-bold text-white text-[13px]">{sol.user_name}</p>
                    <p className="font-sans text-[10px] text-ndfm-gold">{sol.area}</p>
                  </div>
                </div>
                <ChevronRight size={16} className={`transition-transform ${isSelected ? 'text-ndfm-gold rotate-90' : 'text-white/20'}`} />
              </div>
              {/* Progress bar */}
              <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-400 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              <p className="font-sans text-[10px] text-white/30 mt-1.5">{progress}% completado</p>
            </button>
          );
        })}
      </div>

      {/* Mentee Detail */}
      <AnimatePresence mode="wait">
        {selectedMentee && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden">
            <div className="p-5 border-b border-white/8 bg-black/20">
              <h3 className="font-serif font-bold text-white text-[18px]">{selectedMentee.user_name}</h3>
              <p className="font-sans text-[12px] text-white/40 mt-1">Área: {selectedMentee.area} · Metas: {selectedMentee.goals}</p>
            </div>

            <div className="flex border-b border-white/5">
              {["progreso", "sesiones", "tareas"].map(t => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`flex-1 py-3 font-sans text-[12px] font-bold transition-colors ${activeTab === t ? 'text-ndfm-gold border-b-2 border-ndfm-gold' : 'text-white/35 hover:text-white/60'}`}>
                  {t === "progreso" ? "Hitos" : t === "sesiones" ? "Sesiones" : "Tareas"}
                </button>
              ))}
            </div>

            <div className="p-5">
              {activeTab === "progreso" && (
                <MilestoneTracker milestones={selectedMentee.milestones || DEFAULT_MILESTONES} onToggle={handleMilestoneToggle} />
              )}
              {activeTab === "sesiones" && (
                <SessionNotes sessions={sessions} onAdd={handleAddSession} isMentor={true} />
              )}
              {activeTab === "tareas" && (
                <TaskList solicitudId={selectedMentee.id} tasks={tasks} setTasks={setTasks} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TaskList({ solicitudId, tasks, setTasks }) {
  const [newTask, setNewTask] = useState("");

  const addTask = async () => {
    if (!newTask.trim()) return;
    const t = await base44.entities.MentoriaTarea.create({ solicitud_id: solicitudId, title: newTask, completed: false });
    setTasks([...tasks, t]);
    setNewTask("");
  };

  const toggle = async (task) => {
    const updated = await base44.entities.MentoriaTarea.update(task.id, { completed: !task.completed });
    setTasks(tasks.map(t => t.id === task.id ? updated : t));
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()}
          placeholder="Añadir tarea..." className="flex-1 px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
        <button onClick={addTask} className="px-4 py-2.5 bg-ndfm-gold text-ndfm-dark rounded-xl font-sans font-bold text-[12px]"><Plus size={14} /></button>
      </div>
      {tasks.map(t => (
        <div key={t.id} onClick={() => toggle(t)}
          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${t.completed ? 'bg-green-500/8 border-green-500/20' : 'bg-white/3 border-white/8 hover:border-ndfm-gold/30'}`}>
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${t.completed ? 'bg-green-500 border-green-500' : 'border-white/20'}`}>
            {t.completed && <CheckCircle2 size={12} className="text-white" />}
          </div>
          <span className={`font-sans text-[13px] ${t.completed ? 'text-green-400/60 line-through' : 'text-white/70'}`}>{t.title}</span>
        </div>
      ))}
    </div>
  );
}