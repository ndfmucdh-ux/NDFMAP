import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { Plus, Check, Trash2, AlertCircle, Clock } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PRIORITY_COLORS = {
  alta: "bg-red-500/15 text-red-400 border-red-500/20",
  media: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  baja: "bg-green-500/15 text-green-400 border-green-500/20",
};

export default function EventTaskPanel({ eventoId, isAdmin }) {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", assigned_to: "", assigned_name: "", priority: "media", due_date: "", notes: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadTasks(); }, [eventoId]);

  const loadTasks = async () => {
    setLoading(true);
    const res = await base44.entities.EventoTarea.filter({ evento_id: eventoId }, "-created_date", 100);
    setTasks(res);
    setLoading(false);
  };

  const addTask = async () => {
    if (!form.title) return;
    await base44.entities.EventoTarea.create({ evento_id: eventoId, ...form });
    setForm({ title: "", assigned_to: "", assigned_name: "", priority: "media", due_date: "", notes: "" });
    setShowForm(false);
    loadTasks();
  };

  const updateStatus = async (id, status) => {
    await base44.entities.EventoTarea.update(id, { status });
    loadTasks();
  };

  const deleteTask = async (id) => {
    if (!confirm("¿Eliminar?")) return;
    await base44.entities.EventoTarea.delete(id);
    loadTasks();
  };

  if (loading) return <div className="flex justify-center py-10"><div className="w-5 h-5 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-4">
      {isAdmin && (
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light">
          <Plus size={14} /> Agregar Tarea
        </button>
      )}

      {showForm && (
        <div className="bg-black/20 border border-ndfm-gold/20 rounded-2xl p-4 space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Nombre de la tarea *"
            className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          <div className="grid grid-cols-2 gap-3">
            <input value={form.assigned_name} onChange={e => setForm({ ...form, assigned_name: e.target.value })} placeholder="Asignado a"
              className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            <NativeSelect value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2.5 bg-ndfm-dark border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none">
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </NativeSelect>
          </div>
          <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })}
            className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="font-sans text-[11px] text-white/40 px-3 py-2">Cancelar</button>
            <button onClick={addTask} className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-lg font-sans font-bold text-[11px]">Crear</button>
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <p className="font-sans text-[12px] text-white/25 text-center py-8">No hay tareas asignadas.</p>
      ) : tasks.map(t => (
        <div key={t.id} className={`p-4 rounded-xl border transition-all ${t.status === 'completada' ? 'bg-green-500/5 border-green-500/15' : 'bg-white/3 border-white/8'}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`px-2 py-0.5 rounded-full font-sans text-[9px] font-bold uppercase border ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                <span className={`px-2 py-0.5 rounded-full font-sans text-[9px] font-bold ${t.status === 'completada' ? 'bg-green-500/15 text-green-400' : t.status === 'en_progreso' ? 'bg-blue-500/15 text-blue-400' : 'bg-white/8 text-white/40'}`}>
                  {t.status}
                </span>
              </div>
              <p className={`font-sans font-medium text-[13px] ${t.status === 'completada' ? 'text-green-400/60 line-through' : 'text-white/80'}`}>{t.title}</p>
              {t.assigned_name && <p className="font-sans text-[10px] text-white/30 mt-1">→ {t.assigned_name}</p>}
              {t.due_date && <p className="font-sans text-[10px] text-white/20 mt-0.5 flex items-center gap-1"><Clock size={9} /> {t.due_date}</p>}
            </div>
            {isAdmin && (
              <div className="flex gap-1 shrink-0">
                {t.status !== "completada" && (
                  <button onClick={() => updateStatus(t.id, t.status === "pendiente" ? "en_progreso" : "completada")}
                    className="w-7 h-7 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400 hover:bg-green-500/20">
                    <Check size={13} />
                  </button>
                )}
                <button onClick={() => deleteTask(t.id)} className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20">
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}