import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { X, Save, Loader2, Plus } from "lucide-react";

export default function CreateItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState(item || {
    title: "", description: "", content: "", category: "nota", tags: [], is_public: false
  });
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      setTagInput("");
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl w-full max-w-[500px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <h3 className="font-serif font-bold text-white text-[18px]">{item ? "Editar" : "Nuevo"} Elemento</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1 block">Título *</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[14px] focus:border-ndfm-gold outline-none" />
          </div>

          <div>
            <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1 block">Categoría</label>
            <NativeSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white/70 font-sans text-[13px] focus:border-ndfm-gold outline-none">
              <option value="nota">Nota</option>
              <option value="devocional">Devocional</option>
              <option value="recurso">Recurso</option>
              <option value="reporte">Reporte</option>
              <option value="lista">Lista</option>
              <option value="otro">Otro</option>
            </NativeSelect>
          </div>

          <div>
            <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1 block">Descripción</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white/70 font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
          </div>

          <div>
            <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1 block">Contenido</label>
            <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
              rows={4} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white/70 font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
          </div>

          <div>
            <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1 block">Etiquetas</label>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())}
                placeholder="Agregar etiqueta..."
                className="flex-1 bg-black/20 border border-white/8 rounded-xl px-3 py-2 text-white/60 font-sans text-[12px] focus:border-ndfm-gold outline-none" />
              <button onClick={addTag} className="bg-white/5 border border-white/10 rounded-xl px-3 text-white/50 hover:text-ndfm-gold"><Plus size={14} /></button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {form.tags.map((t, i) => (
                  <span key={i} className="font-sans text-[10px] text-ndfm-gold bg-ndfm-gold/10 px-2 py-1 rounded-full flex items-center gap-1">
                    {t}
                    <button onClick={() => setForm({ ...form, tags: form.tags.filter((_, idx) => idx !== i) })} className="text-ndfm-gold/50 hover:text-red-400">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" checked={form.is_public} onChange={e => setForm({ ...form, is_public: e.target.checked })}
              className="w-4 h-4 accent-amber-500" />
            <span className="font-sans text-[12px] text-white/50">Público (visible para todos)</span>
          </div>

          <button onClick={handleSave} disabled={saving || !form.title.trim()}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3 rounded-xl disabled:opacity-40 flex items-center justify-center gap-2 shadow-gold">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {item ? "Guardar Cambios" : "Crear Elemento"}
          </button>
        </div>
      </div>
    </div>
  );
}