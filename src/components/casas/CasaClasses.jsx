import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Check, X, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function CasaClasses({ casa }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", date: "", time: casa.time || "19:00", topic: "", description: "", materials: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, [casa.id]);
  const load = async () => {
    const data = await base44.entities.CasaClase.filter({ casa_id: casa.id }, "-date", 100);
    setClasses(data);
    setLoading(false);
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      await base44.entities.CasaClase.create({ ...form, casa_id: casa.id });
      setForm({ title: "", date: "", time: casa.time || "19:00", topic: "", description: "", materials: "" });
      setShowAdd(false);
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo programar la clase. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const markComplete = async (c) => {
    try {
      await base44.entities.CasaClase.update(c.id, { status: "completada" });
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo marcar como completada.");
    }
  };

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  const upcoming = classes.filter(c => c.status === "programada");
  const completed = classes.filter(c => c.status === "completada");

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-white text-[18px]">Clases Programadas</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full"><Plus size={12} /> Nueva Clase</button>
      </div>

      {upcoming.length === 0 && <p className="text-white/40 font-sans text-[13px] mb-4">No hay clases programadas.</p>}
      <div className="space-y-2 mb-6">
        {upcoming.map(c => (
          <div key={c.id} className="bg-ndfm-surface border border-ndfm-gold/20 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-serif font-bold text-white text-[14px]">{c.title}</h4>
                <p className="font-sans text-[11px] text-ndfm-gold flex items-center gap-1 mt-1"><Calendar size={10} /> {c.date} a las {c.time}</p>
                {c.topic && <p className="font-sans text-[11px] text-white/40 mt-1">📖 {c.topic}</p>}
                {c.description && <p className="font-sans text-[11px] text-white/30 mt-1">{c.description}</p>}
              </div>
              <button onClick={() => markComplete(c)} className="p-2 rounded-full bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white transition-colors"><Check size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {completed.length > 0 && (
        <div>
          <h4 className="font-sans font-bold text-white/40 text-[12px] uppercase tracking-wider mb-3">Completadas ({completed.length})</h4>
          <div className="space-y-2">
            {completed.slice(0, 10).map(c => (
              <div key={c.id} className="bg-black/20 border border-white/5 rounded-xl p-3 flex items-center gap-3">
                <Check size={14} className="text-green-400 shrink-0" />
                <div>
                  <p className="font-sans font-bold text-white/60 text-[12px]">{c.title}</p>
                  <p className="font-sans text-[10px] text-white/30">{c.date} · {c.topic}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl p-5 w-full max-w-[450px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-serif font-bold text-white text-[16px]">Programar Clase</h4>
              <button onClick={() => setShowAdd(false)} className="text-white/40"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Título de la clase *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                <input type="time" value={form.time} onChange={e => setForm({...form, time: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              <input value={form.topic} onChange={e => setForm({...form, topic: e.target.value})} placeholder="Tema / Pasaje Bíblico" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descripción" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <button onClick={handleAdd} disabled={saving || !form.title || !form.date} className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl disabled:opacity-40">{saving ? "Guardando..." : "Programar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}