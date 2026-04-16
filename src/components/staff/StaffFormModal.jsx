import { useState } from "react";
import { X, Save, Upload, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AiImageGenerator from "../AiImageGenerator";

const TEAMS = ["Equipo Apostólico", "Pastores", "Líderes de Ministerio", "Equipo de Adoración", "Equipo Administrativo", "Voluntarios Clave"];

export default function StaffFormModal({ member, onClose, onSaved }) {
  const isEdit = !!member?.id;
  const [form, setForm] = useState({
    full_name: member?.full_name || "",
    role: member?.role || "",
    team: member?.team || "Equipo Apostólico",
    bio: member?.bio || "",
    avatar_url: member?.avatar_url || "",
    avatar_position: member?.avatar_position || "top",
    email: member?.email || "",
    phone: member?.phone || "",
    order: member?.order || 0,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSave = async () => {
    if (!form.full_name) return;
    setSaving(true);
    if (isEdit) {
      await base44.entities.EquipoMiembro.update(member.id, form);
    } else {
      await base44.entities.EquipoMiembro.create(form);
    }
    setSaving(false);
    onSaved();
  };

  const handleDelete = async () => {
    if (!confirm("¿Eliminar este miembro del equipo?")) return;
    await base44.entities.EquipoMiembro.delete(member.id);
    onSaved();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, avatar_url: file_url });
    setUploading(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl w-full max-w-[520px] max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-ndfm-surface z-10 rounded-t-3xl">
          <h3 className="font-serif font-bold text-white text-[18px]">{isEdit ? "Editar Miembro" : "Agregar Miembro"}</h3>
          <div className="flex items-center gap-2">
            {isEdit && (
              <button onClick={handleDelete} className="p-2 text-red-400/60 hover:text-red-400 rounded-full hover:bg-red-500/10">
                <Trash2 size={16} />
              </button>
            )}
            <button onClick={onClose} className="p-2 text-white/40 hover:text-white rounded-full hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Photo */}
          <div className="text-center">
            {form.avatar_url && (
              <img src={form.avatar_url} alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-ndfm-gold/30 shadow-lg" />
            )}
            <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
              {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <><Upload size={15} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white/70">Subir Foto</span></>}
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </label>
            <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, avatar_url: url })} contextHint="professional portrait photo of church ministry staff member" />
          </div>

          {/* Photo Position */}
          <div>
            <label className="block font-sans text-[10px] text-white/50 uppercase tracking-wider mb-1.5">Posición de la Foto</label>
            <div className="flex gap-2">
              {["top", "center", "bottom"].map(pos => (
                <button key={pos} type="button" onClick={() => setForm({ ...form, avatar_position: pos })}
                  className={`flex-1 py-2 rounded-lg font-sans text-[11px] font-bold transition-all border ${form.avatar_position === pos ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-black/20 text-white/50 border-white/10 hover:border-ndfm-gold/40"}`}>
                  {pos === "top" ? "Arriba" : pos === "center" ? "Centro" : "Abajo"}
                </button>
              ))}
            </div>
          </div>

          <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Nombre Completo *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none" />
          <input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Cargo / Título (ej: Pastor Principal)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none" />
          
          <select value={form.team} onChange={e => setForm({ ...form, team: e.target.value })} className="w-full px-4 py-3 bg-ndfm-surface border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none">
            {TEAMS.map(t => <option key={t} value={t} className="bg-ndfm-dark">{t}</option>)}
          </select>

          <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Biografía breve..." rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none resize-none" />

          <div className="grid grid-cols-2 gap-3">
            <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Teléfono" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          </div>

          <input type="number" value={form.order} onChange={e => setForm({ ...form, order: Number(e.target.value) })} placeholder="Orden (0, 1, 2...)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
        </div>

        <div className="p-5 border-t border-white/10">
          <button onClick={handleSave} disabled={saving || !form.full_name}
            className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> {isEdit ? "Guardar Cambios" : "Agregar Miembro"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}