import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Users, ShieldCheck, Plus, X, Sparkles, User } from "lucide-react";

export default function NurseryVolunteers({ volunteers, isAdmin, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "caregiver", schedule_day: "Domingo" });
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");

  const handleSave = async () => {
    if (!form.name || !form.email) return;
    await base44.entities.NurseryVolunteer.create(form);
    setForm({ name: "", email: "", phone: "", role: "caregiver", schedule_day: "Domingo" });
    setShowForm(false);
    onRefresh();
  };

  const handleAiRotation = async () => {
    setAiSuggesting(true);
    const names = volunteers.map(v => `${v.name} (${v.role}, ${v.schedule_day})`).join(", ");
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres el coordinador de guardería de una iglesia. Aquí están los voluntarios: ${names}. Sugiere una rotación equitativa para las próximas 4 semanas considerando descanso, certificación y roles. Formato tabla simple en español.`
    });
    setAiSuggestion(typeof res === "string" ? res : res?.text || "Sin sugerencia");
    setAiSuggesting(false);
  };

  const ROLE_LABELS = { lead: "Líder", caregiver: "Cuidador", greeter: "Recepción", substitute: "Sustituto" };
  const ROLE_COLORS = { lead: "text-ndfm-gold bg-ndfm-gold/10", caregiver: "text-emerald-400 bg-emerald-500/10", greeter: "text-sky-400 bg-sky-500/10", substitute: "text-violet-400 bg-violet-500/10" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2"><Users size={18} className="text-ndfm-gold" /> Voluntarios</h3>
        {isAdmin && (
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full">
            <Plus size={12} /> Agregar
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nombre" className="bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" className="bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Teléfono" className="bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            <NativeSelect value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
              <option value="lead">Líder</option><option value="caregiver">Cuidador</option><option value="greeter">Recepción</option><option value="substitute">Sustituto</option>
            </NativeSelect>
            <NativeSelect value={form.schedule_day} onChange={e => setForm({...form, schedule_day: e.target.value})} className="bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
              <option value="Domingo">Domingo</option><option value="Miércoles">Miércoles</option><option value="Sábado">Sábado</option>
            </NativeSelect>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} className="flex-1 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] py-2.5 rounded-xl">Guardar</button>
            <button onClick={() => setShowForm(false)} className="px-4 bg-white/5 text-white/50 rounded-xl"><X size={14} /></button>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {volunteers.map(v => (
          <div key={v.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/20 transition-all flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
              {v.photo_url ? <img src={v.photo_url} className="w-full h-full rounded-full object-cover" /> : <User size={16} className="text-white/30" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[13px]">{v.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${ROLE_COLORS[v.role]}`}>{ROLE_LABELS[v.role]}</span>
                {v.certified && <ShieldCheck size={12} className="text-emerald-400" />}
              </div>
              <p className="font-sans text-[10px] text-white/30 mt-1">{v.schedule_day}</p>
            </div>
          </div>
        ))}
      </div>

      {/* AI Rotation suggestion */}
      <button onClick={handleAiRotation} disabled={aiSuggesting || volunteers.length === 0}
        className="w-full bg-purple-500/10 border border-purple-500/20 rounded-2xl p-4 flex items-center justify-center gap-2 font-sans font-bold text-[12px] text-purple-300 hover:bg-purple-500/20 transition-all disabled:opacity-30">
        {aiSuggesting ? <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" /> : <Sparkles size={16} />}
        IA: Sugerir Rotación de Voluntarios
      </button>
      {aiSuggestion && (
        <div className="bg-purple-500/5 border border-purple-500/15 rounded-2xl p-5">
          <pre className="font-sans text-[12px] text-white/60 whitespace-pre-wrap">{aiSuggestion}</pre>
        </div>
      )}
    </div>
  );
}