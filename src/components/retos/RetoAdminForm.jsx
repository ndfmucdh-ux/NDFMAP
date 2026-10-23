import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { X, Plus, Trash2, Wand2, Loader2 } from "lucide-react";
import AiImageGenerator from "../AiImageGenerator";

const LEVELS = [
  { key: "Semilla", emoji: "🌱" },
  { key: "Raíz", emoji: "🌿" },
  { key: "Árbol", emoji: "🌳" },
  { key: "Fruto", emoji: "🍇" },
];

export default function RetoAdminForm({ onClose, onSaved }) {
  const [form, setForm] = useState({
    title: "", description: "", level: "Semilla", duration_days: 21,
    cover_image_url: "", badge_name: "", badge_image_url: "",
    points_reward: 200, active: true, daily_tasks: [],
  });
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const addTask = () => {
    setForm(f => ({
      ...f,
      daily_tasks: [...f.daily_tasks, { day: f.daily_tasks.length + 1, title: "", description: "", bible_verse: "", action_points: [] }],
    }));
  };

  const updateTask = (idx, field, value) => {
    setForm(f => {
      const tasks = [...f.daily_tasks];
      tasks[idx] = { ...tasks[idx], [field]: value };
      return { ...f, daily_tasks: tasks };
    });
  };

  const removeTask = (idx) => {
    setForm(f => ({ ...f, daily_tasks: f.daily_tasks.filter((_, i) => i !== idx).map((t, i) => ({ ...t, day: i + 1 })) }));
  };

  const generateTasks = async () => {
    if (!form.title) return;
    setGenerating(true);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Genera ${form.duration_days} tareas diarias para un reto espiritual cristiano titulado "${form.title}". Descripción: ${form.description || "Reto de fe"}. Nivel: ${form.level}.
Cada tarea debe tener: title (corto), description (1-2 oraciones), bible_verse (referencia bíblica), action_points (array de 2-3 acciones prácticas).
Genera EXACTAMENTE ${form.duration_days} tareas numeradas del día 1 al ${form.duration_days}.`,
      response_json_schema: {
        type: "object",
        properties: {
          tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                day: { type: "number" },
                title: { type: "string" },
                description: { type: "string" },
                bible_verse: { type: "string" },
                action_points: { type: "array", items: { type: "string" } },
              },
            },
          },
        },
      },
    });
    if (res?.tasks) setForm(f => ({ ...f, daily_tasks: res.tasks }));
    setGenerating(false);
  };

  const handleSave = async () => {
    if (!form.title) return;
    setSaving(true);
    await base44.entities.RetoEspiritual.create({ ...form, participants_count: 0 });
    setSaving(false);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[640px] max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 p-5 flex items-center justify-between z-10 rounded-t-3xl">
          <h3 className="font-serif font-bold text-white text-[20px]">Crear Reto Espiritual</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título del reto *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 mb-1">Nivel</label>
              <NativeSelect value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none">
                {LEVELS.map(l => <option key={l.key} value={l.key} className="bg-ndfm-dark">{l.emoji} {l.key}</option>)}
              </NativeSelect>
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 mb-1">Días</label>
              <input type="number" value={form.duration_days} onChange={e => setForm({ ...form, duration_days: parseInt(e.target.value) || 21 })} className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 mb-1">Puntos</label>
              <input type="number" value={form.points_reward} onChange={e => setForm({ ...form, points_reward: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input value={form.badge_name} onChange={e => setForm({ ...form, badge_name: e.target.value })} placeholder="Nombre de insignia" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            <input value={form.badge_image_url} onChange={e => setForm({ ...form, badge_image_url: e.target.value })} placeholder="URL insignia (emoji ok)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          </div>

          {/* Cover image */}
          <div className="space-y-2">
            <label className="block font-sans text-[10px] text-white/40">Imagen de portada</label>
            {form.cover_image_url && <img src={form.cover_image_url} className="h-24 w-full object-cover rounded-xl border border-white/10" />}
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              <Plus size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white/70">Subir Imagen</span>
              <input type="file" className="hidden" accept="image/*" onChange={async e => {
                const file = e.target.files[0]; if (!file) return;
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm(f => ({ ...f, cover_image_url: file_url }));
              }} />
            </label>
            <AiImageGenerator onImageGenerated={url => setForm(f => ({ ...f, cover_image_url: url }))} contextHint="spiritual challenge cover for church" />
          </div>

          {/* Daily tasks */}
          <div className="border-t border-white/8 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-sans font-bold text-white text-[14px]">Tareas Diarias ({form.daily_tasks.length})</h4>
              <div className="flex gap-2">
                <button onClick={generateTasks} disabled={generating || !form.title} className="flex items-center gap-1.5 bg-purple-500/20 border border-purple-500/30 text-purple-300 px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold hover:bg-purple-500/30 disabled:opacity-40 transition-colors">
                  {generating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />} IA Generar
                </button>
                <button onClick={addTask} className="flex items-center gap-1 bg-white/10 text-white/60 px-3 py-1.5 rounded-lg font-sans text-[11px] font-bold hover:bg-white/20">
                  <Plus size={12} /> Manual
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {form.daily_tasks.map((t, i) => (
                <div key={i} className="bg-black/20 border border-white/6 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[10px] font-bold text-ndfm-gold">Día {t.day}</span>
                    <button onClick={() => removeTask(i)} className="text-red-400/50 hover:text-red-400"><Trash2 size={12} /></button>
                  </div>
                  <input value={t.title} onChange={e => updateTask(i, "title", e.target.value)} placeholder="Título" className="w-full px-3 py-2 bg-black/20 border border-white/8 rounded-lg text-white font-sans text-[11px] focus:border-ndfm-gold outline-none" />
                  <textarea value={t.description} onChange={e => updateTask(i, "description", e.target.value)} placeholder="Descripción" rows={1} className="w-full px-3 py-2 bg-black/20 border border-white/8 rounded-lg text-white font-sans text-[11px] focus:border-ndfm-gold outline-none resize-none" />
                  <input value={t.bible_verse} onChange={e => updateTask(i, "bible_verse", e.target.value)} placeholder="Versículo" className="w-full px-3 py-2 bg-black/20 border border-white/8 rounded-lg text-white font-sans text-[11px] focus:border-ndfm-gold outline-none" />
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleSave} disabled={saving || !form.title} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[14px] shadow-gold disabled:opacity-40 active:scale-[0.97] transition-transform">
            {saving ? "Creando..." : "Publicar Reto"}
          </button>
        </div>
      </div>
    </div>
  );
}