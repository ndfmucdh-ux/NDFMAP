import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { X, Save } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function TaskCreateModal({ onClose, onSaved }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: "", description: "", assigned_to: "", assigned_name: "",
    priority: "media", type: "tarea", due_date: "", scope: "general",
    evento_id: "", ministerio_id: "",
  });
  const [saving, setSaving] = useState(false);
  const [events, setEvents] = useState([]);
  const [ministries, setMinistries] = useState([]);

  useEffect(() => {
    base44.entities.Evento.list("-date", 50).then(setEvents).catch(() => {});
    base44.entities.Ministerio.list("-created_date", 50).then(setMinistries).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    await base44.entities.EventoTarea.create(form);
    onSaved();
    onClose();
  };

  const set = (k, v) => setForm({ ...form, [k]: v });

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end lg:items-center justify-center" onClick={onClose}>
      <div className="bg-ndfm-surface border-t lg:border border-ndfm-gold/20 rounded-t-3xl lg:rounded-3xl w-full max-w-[550px] max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 p-4 flex items-center justify-between rounded-t-3xl z-10">
          <h3 className="font-serif font-bold text-white text-[18px]">Nueva Tarea</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Título *</label>
            <input value={form.title} onChange={e => set("title", e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-white focus:border-ndfm-gold outline-none" />
          </div>
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Descripción</label>
            <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Tipo</label>
              <NativeSelect value={form.type} onChange={e => set("type", e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none">
                <option value="tarea">Tarea</option>
                <option value="examen">Examen</option>
                <option value="quiz">Quiz</option>
                <option value="trabajo">Trabajo</option>
              </NativeSelect>
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Prioridad</label>
              <NativeSelect value={form.priority} onChange={e => set("priority", e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none">
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </NativeSelect>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Ámbito</label>
              <NativeSelect value={form.scope} onChange={e => set("scope", e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none">
                <option value="general">General</option>
                <option value="evento">Evento</option>
                <option value="ministerio">Ministerio</option>
              </NativeSelect>
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Fecha Límite</label>
              <input type="date" value={form.due_date} onChange={e => set("due_date", e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none" />
            </div>
          </div>
          {form.scope === "evento" && (
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Evento</label>
              <NativeSelect value={form.evento_id} onChange={e => set("evento_id", e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none">
                <option value="">— Seleccionar —</option>
                {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
              </NativeSelect>
            </div>
          )}
          {form.scope === "ministerio" && (
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Ministerio</label>
              <NativeSelect value={form.ministerio_id} onChange={e => set("ministerio_id", e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none">
                <option value="">— Seleccionar —</option>
                {ministries.map(m => <option key={m.id} value={m.id}>{m.name || m.title}</option>)}
              </NativeSelect>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Email del asignado</label>
              <input value={form.assigned_to} onChange={e => set("assigned_to", e.target.value)} placeholder="email@example.com"
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none" />
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1">Nombre del asignado</label>
              <input value={form.assigned_name} onChange={e => set("assigned_name", e.target.value)} placeholder="Nombre"
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[13px] text-white focus:border-ndfm-gold outline-none" />
            </div>
          </div>
          <button onClick={handleSave} disabled={saving || !form.title.trim()}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 shadow-gold transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            Crear Tarea
          </button>
        </div>
      </div>
    </div>
  );
}