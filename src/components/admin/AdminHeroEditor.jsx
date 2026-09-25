import { useState } from "react";
import { X, Save, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AiImageGenerator from "../AiImageGenerator";
import ImagePositionEditor from "./ImagePositionEditor";

export default function AdminHeroEditor({ pageId, current, defaults, onSave, onClose, showTag = true }) {
  const [form, setForm] = useState({
    tag: current?.tag || defaults.tag || "",
    title: current?.title || defaults.title || "",
    subtitle: current?.subtitle || defaults.subtitle || "",
    image_url: current?.image_url || defaults.image_url || "",
    image_position_x: current?.image_position_x ?? 50,
    image_position_y: current?.image_position_y ?? 30,
    image_scale: current?.image_scale ?? 100,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const payload = { ...form, page_id: pageId };
    let result;
    if (current?.id) {
      result = await base44.entities.PageSetting.update(current.id, payload);
    } else {
      result = await base44.entities.PageSetting.create(payload);
    }
    onSave(result);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[500px] text-left" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-serif font-bold text-[20px] text-white">Editar Encabezado</h3>
          <button onClick={onClose} className="text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          <div>
            <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Imagen de Fondo</label>
            <label className="flex items-center justify-center gap-2 w-full bg-black/40 border border-white/20 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              <Upload size={16} className="text-ndfm-gold" />
              <span className="font-sans text-[13px] font-bold text-white">Subir Nueva Imagen</span>
              <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                setSaving(true);
                const { file_url } = await base44.integrations.Core.UploadFile({ file });
                setForm({ ...form, image_url: file_url });
                setSaving(false);
              }} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, image_url: url })} contextHint="page header background" />
          </div>

          {/* Image Position Sliders */}
          <ImagePositionEditor
            imageUrl={form.image_url}
            posX={form.image_position_x}
            posY={form.image_position_y}
            scale={form.image_scale}
            onChange={({ posX, posY, scale }) => setForm({ ...form, image_position_x: posX, image_position_y: posY, image_scale: scale })}
          />

          {showTag && <div>
            <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Etiqueta (Tag)</label>
            <input value={form.tag} onChange={e => setForm({ ...form, tag: e.target.value })} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-white focus:border-ndfm-gold outline-none" />
          </div>}

          <div>
            <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Título</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[16px] font-serif font-bold text-white focus:border-ndfm-gold outline-none" />
          </div>

          <div>
            <label className="block text-[11px] font-sans text-white/50 uppercase tracking-wider mb-2">Subtítulo</label>
            <textarea rows={3} value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-white focus:border-ndfm-gold outline-none resize-none" />
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="w-full mt-6 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2 shadow-gold disabled:opacity-50">
          {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> Guardar Cambios</>}
        </button>
      </div>
    </div>
  );
}