import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Building2, Save, Upload } from "lucide-react";

export default function CampusCreateForm({ onCreated }) {
  const [form, setForm] = useState({ name: "", city: "", state: "", address: "", pastor_name: "", pastor_email: "", phone: "", timezone: "America/Detroit" });
  const [logo, setLogo] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.city) return;
    setSaving(true);

    let logo_url = "";
    if (logo) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: logo });
      logo_url = file_url;
    }

    const code = form.name.substring(0, 4).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
    
    const campus = await base44.entities.Campus.create({
      ...form,
      logo_url,
      code,
      status: "active",
      member_count: 0
    });

    setSaving(false);
    onCreated(campus);
  };

  return (
    <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
          <Building2 size={18} className="text-ndfm-gold" />
        </div>
        <div>
          <h3 className="font-serif font-bold text-white text-[18px]">Crear Nuevo Campus</h3>
          <p className="font-sans text-[11px] text-white/40">Se generará un código de acceso único</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: "name", label: "Nombre del Campus", placeholder: "Ej: NDFM Houston", required: true },
            { key: "city", label: "Ciudad", placeholder: "Ej: Houston", required: true },
            { key: "state", label: "Estado", placeholder: "Ej: Texas" },
            { key: "address", label: "Dirección", placeholder: "123 Main St" },
            { key: "pastor_name", label: "Pastor Principal", placeholder: "Nombre del pastor" },
            { key: "pastor_email", label: "Email del Pastor", placeholder: "pastor@email.com" },
            { key: "phone", label: "Teléfono", placeholder: "+1 (555) 123-4567" },
          ].map(f => (
            <div key={f.key}>
              <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-1.5">{f.label}</label>
              <input
                value={form[f.key]}
                onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                required={f.required}
                className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-1.5">Logo del Campus</label>
          <label className="flex items-center justify-center gap-2 w-full bg-black/20 border border-dashed border-white/15 rounded-xl py-4 cursor-pointer hover:border-ndfm-gold/30 transition-colors">
            <Upload size={16} className="text-white/40" />
            <span className="font-sans text-[12px] text-white/40">{logo ? logo.name : "Subir logo"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={e => setLogo(e.target.files[0])} />
          </label>
        </div>

        <button type="submit" disabled={saving} className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl hover:bg-ndfm-gold-light transition-all shadow-gold disabled:opacity-50">
          {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> Crear Campus</>}
        </button>
      </form>
    </div>
  );
}