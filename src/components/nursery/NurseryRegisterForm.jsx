import { useState } from "react";
import { base44 } from "@/api/base44Client";
import PrivateImage from "@/components/shared/PrivateImage";
import { Baby, CheckCircle2, Upload } from "lucide-react";

export default function NurseryRegisterForm({ onRefresh }) {
  const [form, setForm] = useState({ child_name: "", age_months: "", parent_name: "", parent_email: "", parent_phone: "", allergies: "", special_notes: "", photo_url: "" });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.child_name || !form.parent_name) return;
    setSaving(true);
    await base44.entities.NurseryChild.create({ ...form, status: "registered", age_months: form.age_months ? parseInt(form.age_months) : 0 });
    setSaving(false);
    setDone(true);
    onRefresh();
    setTimeout(() => { setDone(false); setForm({ child_name: "", age_months: "", parent_name: "", parent_email: "", parent_phone: "", allergies: "", special_notes: "", photo_url: "" }); }, 3000);
  };

  if (done) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-10 text-center">
        <CheckCircle2 size={48} className="text-emerald-400 mx-auto mb-4" />
        <h3 className="font-serif font-bold text-white text-[20px] mb-2">¡Registrado!</h3>
        <p className="font-sans text-white/50 text-[13px]">El niño ha sido añadido al sistema de la guardería.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="bg-ndfm-surface border border-white/8 rounded-3xl p-6 space-y-4">
      <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2"><Baby size={18} className="text-ndfm-gold" /> Registrar Nuevo Niño</h3>
      <div className="grid grid-cols-2 gap-3">
        <input required value={form.child_name} onChange={e => setForm({...form, child_name: e.target.value})} placeholder="Nombre del Niño" className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
        <input value={form.age_months} onChange={e => setForm({...form, age_months: e.target.value})} placeholder="Edad (meses)" type="number" className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input required value={form.parent_name} onChange={e => setForm({...form, parent_name: e.target.value})} placeholder="Nombre del Padre/Madre" className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
        <input value={form.parent_email} onChange={e => setForm({...form, parent_email: e.target.value})} placeholder="Email" type="email" className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
      </div>
      <input value={form.parent_phone} onChange={e => setForm({...form, parent_phone: e.target.value})} placeholder="Teléfono" className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
      <input value={form.allergies} onChange={e => setForm({...form, allergies: e.target.value})} placeholder="Alergias (si aplica)" className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
      <textarea value={form.special_notes} onChange={e => setForm({...form, special_notes: e.target.value})} placeholder="Notas especiales..." className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[12px] focus:border-ndfm-gold outline-none resize-none h-20" />
      <div>
        <label className="flex items-center justify-center gap-2 w-full bg-black/20 border border-white/10 rounded-xl py-3 cursor-pointer hover:bg-white/5 transition-colors">
          <Upload size={14} className="text-ndfm-gold" /> <span className="font-sans text-[12px] font-bold text-white">Subir Foto</span>
          <input type="file" className="hidden" accept="image/*" onChange={async e => {
            const file = e.target.files[0]; if (!file) return;
            const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
            setForm({...form, photo_url: file_uri});
          }} />
        </label>
        {form.photo_url && <PrivateImage src={form.photo_url} alt="Foto del niño" className="w-16 h-16 rounded-xl object-cover mt-2 border border-white/10" />}
      </div>
      <button type="submit" disabled={saving} className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3.5 rounded-xl shadow-gold disabled:opacity-40 transition-all">
        {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin mx-auto" /> : "Registrar Niño"}
      </button>
    </form>
  );
}