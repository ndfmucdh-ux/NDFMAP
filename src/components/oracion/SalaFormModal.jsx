import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { X, Save, Upload, Trash2 } from "lucide-react";

const CATEGORIES = ["Intercesión General", "Sanidad", "Familia", "Naciones", "Jóvenes", "Liderazgo", "Avivamiento", "Emergencia"];

export default function SalaFormModal({ sala, onClose, onSaved }) {
  const isEdit = !!sala?.id;
  const [form, setForm] = useState({
    name: sala?.name || "",
    description: sala?.description || "",
    category: sala?.category || "Intercesión General",
    image_url: sala?.image_url || "",
    leader_email: sala?.leader_email || "",
    order: sala?.order || 0,
    is_active: sala?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);
    if (isEdit) {
      await base44.entities.SalaOracion.update(sala.id, form);
    } else {
      await base44.entities.SalaOracion.create({ ...form, active_users: [] });
    }
    setSaving(false);
    onSaved();
  };

  const handleDelete = async () => {
    if (!confirm("¿Eliminar esta sala de oración?")) return;
    await base44.entities.SalaOracion.delete(sala.id);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[500px] max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-ndfm-surface z-10 rounded-t-3xl">
          <h3 className="font-serif font-bold text-white text-[18px]">{isEdit ? "Editar Sala" : "Crear Sala de Oración"}</h3>
          <div className="flex items-center gap-2">
            {isEdit && <button onClick={handleDelete} className="p-2 text-red-400/60 hover:text-red-400 rounded-full hover:bg-red-500/10"><Trash2 size={16} /></button>}
            <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10"><X size={18} /></button>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre de la Sala *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción / propósito..." rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
          <NativeSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-3 bg-ndfm-surface border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
            {CATEGORIES.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
          </NativeSelect>
          <input value={form.leader_email} onChange={e => setForm({ ...form, leader_email: e.target.value })} placeholder="Email del líder de la sala" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          
          {/* Image */}
          <div>
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <><Upload size={14} className="text-ndfm-gold" /><span className="font-sans text-[12px] text-white/60">Subir Imagen</span></>}
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0]; if (!file) return;
                setUploading(true);
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm({ ...form, image_url: file_url });
                setUploading(false);
              }} />
            </label>
            {form.image_url && <img src={form.image_url} alt="" className="w-full h-24 object-cover rounded-xl mt-2 border border-white/10" />}
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 accent-ndfm-gold rounded" />
              <span className="font-sans text-[12px] text-white/60">Sala activa</span>
            </label>
            <input type="number" value={form.order} onChange={e => setForm({ ...form, order: Number(e.target.value) })} className="w-20 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" placeholder="Orden" />
          </div>
        </div>
        <div className="p-5 border-t border-white/10">
          <button onClick={handleSave} disabled={saving || !form.name} className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> {isEdit ? "Guardar" : "Crear Sala"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}