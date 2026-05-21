import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, Save, Upload, Wand2 } from "lucide-react";
import AiImageGenerator from "../AiImageGenerator";
import { toast } from "@/components/ui/use-toast";

export default function CategoryTileEditor({ category, currentData, pageSettingId, onSave, onClose }) {
  const [form, setForm] = useState({
    label: currentData?.label || category,
    description: currentData?.description || "",
    image_url: currentData?.image_url || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(category, form);
    } catch (e) {
      toast({ title: "Error guardando", description: "Intenta nuevamente." });
    }
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[440px] shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-serif font-bold text-white text-[18px]">Editar Categoría: {category}</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-sans text-white/50 uppercase tracking-wider mb-1.5">Nombre visible</label>
            <input value={form.label} onChange={e => setForm({ ...form, label: e.target.value })}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          </div>
          <div>
            <label className="block text-[10px] font-sans text-white/50 uppercase tracking-wider mb-1.5">Descripción (opcional)</label>
            <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
          </div>
          <div>
            <label className="block text-[10px] font-sans text-white/50 uppercase tracking-wider mb-1.5">Imagen</label>
            {form.image_url && <img src={form.image_url} className="w-full h-24 object-cover rounded-xl mb-2 border border-white/10" />}
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-2.5 cursor-pointer hover:bg-white/5 transition-colors">
              <Upload size={14} className="text-ndfm-gold" />
              <span className="font-sans text-[12px] font-bold text-white">Subir Imagen</span>
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0]; if (!file) return;
                setSaving(true);
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm({ ...form, image_url: file_url });
                setSaving(false);
              }} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, image_url: url })} contextHint={`category tile image for ${category}`} />
          </div>
          <button onClick={handleSave} disabled={saving}
            className="w-full py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={15} /> Guardar</>}
          </button>
        </div>
      </div>
    </div>
  );
}