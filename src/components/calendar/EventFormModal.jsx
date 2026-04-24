import { X } from "lucide-react";
import AiImageGenerator from "../AiImageGenerator";

const CATEGORIES = ["Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios", "General", "Breeze", "Iglesia"];

export default function EventFormModal({ show, formData, setFormData, editingId, recurrence, setRecurrence, saving, selectedImage, setSelectedImage, onSave, onClose }) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[560px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-white text-[20px]">{editingId ? "Editar" : "Nuevo"} Evento</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
        </div>
        <div className="space-y-4">
          <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título del evento *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
            <input value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} placeholder="Hora (ej: 7:00 PM)" className="px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
          </div>
          <input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="Lugar" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
          <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none">
            {CATEGORIES.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
          </select>
          <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Descripción" rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold resize-none outline-none" />
          <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} className="accent-ndfm-gold w-4 h-4" /><span className="font-sans text-[13px] text-white/70">Marcar como destacado</span></label>
          <input value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} placeholder="URL de imagen" className="w-full px-4 py-3 font-sans text-[12px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
          <select value={recurrence} onChange={e => setRecurrence(e.target.value)} disabled={!!editingId} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none">
            <option value="none">Sin repetición</option><option value="weekly">Semanal</option><option value="monthly">Mensual</option>
          </select>
          <input type="file" accept="image/*" onChange={e => setSelectedImage(e.target.files[0])} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
          <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="church event promotional image" />
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-3 rounded-full border border-white/15 font-sans font-bold text-[13px] text-white/55 hover:border-white/30">Cancelar</button>
            <button onClick={onSave} disabled={saving || !formData.title || !formData.date} className="flex-1 py-3 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
              {saving ? "Guardando..." : editingId ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}