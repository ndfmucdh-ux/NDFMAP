import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { X, Save, Plus, Trash2, GripVertical, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AiImageGenerator from "../AiImageGenerator";
import AiFormularioGenerator from "../ai/AiFormularioGenerator";

const CATEGORIES = ["Eventos", "Voluntariado", "Membresía", "Grupos", "Oración", "Mentoría", "Ministerios", "General"];
const FIELD_TYPES = [
  { value: "text", label: "Texto corto" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Teléfono" },
  { value: "textarea", label: "Texto largo" },
  { value: "select", label: "Desplegable" },
  { value: "radio", label: "Opción única" },
  { value: "checkbox", label: "Múltiple selección" },
  { value: "date", label: "Fecha" },
  { value: "number", label: "Número" },
  { value: "file", label: "Archivo" },
];

export default function FormBuilderModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    category: initial?.category || "General",
    image_url: initial?.image_url || "",
    status: initial?.status || "borrador",
    requires_login: initial?.requires_login ?? true,
    confirmation_message: initial?.confirmation_message || "",
    notify_email: initial?.notify_email || "",
    fields: initial?.fields || [{ label: "", type: "text", required: true, options: [], placeholder: "" }],
  });
  const [saving, setSaving] = useState(false);

  const updateField = (i, key, val) => {
    const f = [...form.fields];
    f[i] = { ...f[i], [key]: val };
    setForm({ ...form, fields: f });
  };

  const addField = () => setForm({ ...form, fields: [...form.fields, { label: "", type: "text", required: false, options: [], placeholder: "" }] });
  const removeField = (i) => setForm({ ...form, fields: form.fields.filter((_, idx) => idx !== i) });

  const addOption = (fi) => {
    const f = [...form.fields];
    f[fi] = { ...f[fi], options: [...(f[fi].options || []), ""] };
    setForm({ ...form, fields: f });
  };
  const updateOption = (fi, oi, val) => {
    const f = [...form.fields];
    f[fi].options[oi] = val;
    setForm({ ...form, fields: f });
  };

  const handleSave = async () => {
    if (!form.title || form.fields.some(f => !f.label)) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[650px] max-h-[92vh] overflow-y-auto shadow-2xl p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-serif font-bold text-white text-[20px]">{initial ? "Editar" : "Nuevo"} Formulario</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>

        <div className="space-y-4">
          <AiFormularioGenerator onGenerated={(data) => setForm({ ...form, title: data.title || form.title, description: data.description || form.description, category: data.category || form.category, confirmation_message: data.confirmation_message || form.confirmation_message, fields: data.fields?.length ? data.fields.map(f => ({ label: f.label, type: f.type || "text", required: f.required ?? true, options: f.options || [], placeholder: f.placeholder || "" })) : form.fields })} />
          {/* Basic info */}
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título del formulario *"
            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif font-bold text-[16px] focus:border-ndfm-gold outline-none" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2}
            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />

          <div className="grid grid-cols-2 gap-3">
            <NativeSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
              {CATEGORIES.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
            </NativeSelect>
            <NativeSelect value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
              <option value="borrador" className="bg-ndfm-dark">Borrador</option>
              <option value="activo" className="bg-ndfm-dark">Activo</option>
              <option value="cerrado" className="bg-ndfm-dark">Cerrado</option>
            </NativeSelect>
          </div>

          {/* Image */}
          <div className="bg-black/20 rounded-xl p-4 border border-white/5">
            <label className="font-sans text-[11px] text-white/40 mb-2 block">Imagen de portada</label>
            {form.image_url && <img src={form.image_url} className="w-full h-24 object-cover rounded-lg mb-2 border border-white/10" />}
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/10 rounded-xl py-2.5 cursor-pointer hover:bg-white/5 transition-colors mb-2">
              <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white/60">Subir imagen</span>
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0]; if (!file) return;
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm({ ...form, image_url: file_url });
              }} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, image_url: url })} contextHint="form cover for church" />
          </div>

          {/* Settings */}
          <div className="grid grid-cols-2 gap-3">
            <input value={form.confirmation_message} onChange={e => setForm({ ...form, confirmation_message: e.target.value })} placeholder="Mensaje de confirmación"
              className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            <input value={form.notify_email} onChange={e => setForm({ ...form, notify_email: e.target.value })} placeholder="Notificar a email"
              className="px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
          </div>

          {/* Fields builder */}
          <div className="border-t border-white/10 pt-4">
            <h4 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-3">Campos del Formulario</h4>
            {form.fields.map((field, fi) => (
              <div key={fi} className="bg-black/20 border border-white/5 rounded-xl p-4 mb-3">
                <div className="flex items-center gap-2 mb-3">
                  <GripVertical size={14} className="text-white/20" />
                  <span className="font-sans text-[11px] font-bold text-ndfm-gold">#{fi + 1}</span>
                  <NativeSelect value={field.type} onChange={e => updateField(fi, "type", e.target.value)}
                    className="px-2 py-1 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[11px] outline-none">
                    {FIELD_TYPES.map(t => <option key={t.value} value={t.value} className="bg-ndfm-dark">{t.label}</option>)}
                  </NativeSelect>
                  <label className="flex items-center gap-1 ml-auto font-sans text-[10px] text-white/30 cursor-pointer">
                    <input type="checkbox" checked={field.required} onChange={e => updateField(fi, "required", e.target.checked)} className="rounded" /> Requerido
                  </label>
                  {form.fields.length > 1 && <button onClick={() => removeField(fi)} className="text-red-400 hover:text-red-300 ml-2"><Trash2 size={14} /></button>}
                </div>
                <input value={field.label} onChange={e => updateField(fi, "label", e.target.value)} placeholder="Nombre del campo *"
                  className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none mb-2" />
                <input value={field.placeholder || ""} onChange={e => updateField(fi, "placeholder", e.target.value)} placeholder="Placeholder (opcional)"
                  className="w-full px-3 py-2 bg-black/20 border border-white/5 rounded-lg text-white font-sans text-[11px] focus:border-ndfm-gold/50 outline-none" />
                
                {["select", "radio", "checkbox"].includes(field.type) && (
                  <div className="mt-2 ml-4 space-y-1.5">
                    {(field.options || []).map((opt, oi) => (
                      <input key={oi} value={opt} onChange={e => updateOption(fi, oi, e.target.value)} placeholder={`Opción ${oi + 1}`}
                        className="w-full px-3 py-1.5 bg-black/20 border border-white/5 rounded-lg text-white font-sans text-[11px] focus:border-ndfm-gold/50 outline-none" />
                    ))}
                    <button onClick={() => addOption(fi)} className="font-sans text-[10px] text-ndfm-gold hover:text-ndfm-gold-light">+ Opción</button>
                  </div>
                )}
              </div>
            ))}
            <button onClick={addField} className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-ndfm-gold/30 font-sans text-[12px] font-bold text-white/50 hover:text-ndfm-gold transition-all">
              + Agregar Campo
            </button>
          </div>

          <button onClick={handleSave} disabled={saving || !form.title}
            className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            {initial ? "Guardar Cambios" : "Crear Formulario"}
          </button>
        </div>
      </div>
    </div>
  );
}