import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Zap, X, Check, Loader2 } from "lucide-react";

const MINISTRIES = [
  { id: "superkids", label: "SuperKids" },
  { id: "youthverse", label: "YouthVerse" },
  { id: "hijas", label: "Hijas del Rey" },
  { id: "hijos", label: "Hijos del Rey" },
  { id: "matrimonios", label: "Matrimonios" },
  { id: "casas", label: "Casas de Vida" },
  { id: "mentoria", label: "Mentoría" },
  { id: "guarderia", label: "Guardería" },
  { id: "voluntarios", label: "Voluntarios" },
  { id: "discipulado", label: "Discipulado" },
  { id: "adoracion", label: "Adoración" },
];

export default function FusionEventCreator({ onCreated, onClose }) {
  const [selected, setSelected] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", date: "", time: "", location: "", xp_multiplier: 2 });
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const toggleMinistry = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const generateWithAi = async () => {
    if (selected.length < 2) return;
    setGenerating(true);
    const labels = selected.map(id => MINISTRIES.find(m => m.id === id)?.label).filter(Boolean);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Genera un evento de fusión de ministerios para la iglesia Nación de Fe Michigan (Awaken Apostolic Network) que combine: ${labels.join(", ")}. El evento debe ser creativo, relevante y atractivo. Responde en español.`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          suggested_date: { type: "string" },
          suggested_time: { type: "string" },
          location: { type: "string" }
        }
      }
    });
    setForm({ ...form, title: res.title, description: res.description, date: res.suggested_date, time: res.suggested_time, location: res.location });
    setGenerating(false);
  };

  const save = async () => {
    if (!form.title || selected.length < 2) return;
    setSaving(true);
    const labels = selected.map(id => MINISTRIES.find(m => m.id === id)?.label).filter(Boolean);
    await base44.entities.FusionEvent.create({
      ...form,
      ministries: labels,
      status: "published"
    });
    setSaving(false);
    onCreated?.();
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[550px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Zap size={18} className="text-ndfm-gold" />
            <h3 className="font-serif font-bold text-white text-[18px]">Evento Fusión</h3>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <p className="font-sans text-[12px] text-white/40 mb-4">Selecciona 2+ ministerios para combinar en un evento especial con XP bonus.</p>

        {/* Ministry selection */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {MINISTRIES.map(m => (
            <button key={m.id} onClick={() => toggleMinistry(m.id)}
              className={`px-3 py-2.5 rounded-xl font-sans text-[11px] font-bold border transition-all ${
                selected.includes(m.id) ? "bg-ndfm-gold/20 border-ndfm-gold/50 text-ndfm-gold" : "bg-white/3 border-white/8 text-white/40 hover:border-white/20"
              }`}>
              {m.label}
            </button>
          ))}
        </div>

        {selected.length >= 2 && (
          <button onClick={generateWithAi} disabled={generating}
            className="w-full mb-4 bg-purple-500/15 border border-purple-500/20 text-purple-300 font-sans font-bold text-[12px] py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-500/25 transition-all disabled:opacity-40">
            {generating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {generating ? "Generando..." : "Auto-generar con IA"}
          </button>
        )}

        <div className="space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título del evento *"
            className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[13px] text-white focus:border-ndfm-gold outline-none" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción"
            className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none resize-none h-20" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
              className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
            <input value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} placeholder="Hora"
              className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
          </div>
          <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Lugar"
            className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none" />
          <div className="flex items-center gap-3">
            <span className="font-sans text-[11px] text-white/40">Multiplicador XP:</span>
            {[1.5, 2, 3].map(x => (
              <button key={x} onClick={() => setForm({ ...form, xp_multiplier: x })}
                className={`px-3 py-1.5 rounded-full font-sans text-[11px] font-bold border transition-all ${form.xp_multiplier === x ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/40 border-white/10"}`}>
                ×{x}
              </button>
            ))}
          </div>
        </div>

        <button onClick={save} disabled={saving || !form.title || selected.length < 2}
          className="w-full mt-5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-40">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          Publicar Evento Fusión
        </button>
      </div>
    </div>
  );
}