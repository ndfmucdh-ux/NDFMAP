import { useState, useEffect } from "react";
import { Plus, Package, Check, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function EventMaterialPanel({ eventoId, isAdmin }) {
  const [materials, setMaterials] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", quantity_needed: 1, quantity_available: 0, responsible_name: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadMaterials(); }, [eventoId]);

  const loadMaterials = async () => {
    setLoading(true);
    const res = await base44.entities.EventoMaterial.filter({ evento_id: eventoId }, "-created_date", 300);
    setMaterials(res);
    setLoading(false);
  };

  const addMaterial = async () => {
    if (!form.name) return;
    const status = form.quantity_available >= form.quantity_needed ? "completo" : form.quantity_available > 0 ? "parcial" : "pendiente";
    await base44.entities.EventoMaterial.create({ evento_id: eventoId, ...form, status });
    setForm({ name: "", quantity_needed: 1, quantity_available: 0, responsible_name: "" });
    setShowForm(false);
    loadMaterials();
  };

  const updateQuantity = async (id, qty) => {
    const mat = materials.find(m => m.id === id);
    const status = qty >= mat.quantity_needed ? "completo" : qty > 0 ? "parcial" : "pendiente";
    await base44.entities.EventoMaterial.update(id, { quantity_available: qty, status });
    loadMaterials();
  };

  const deleteMaterial = async (id) => {
    await base44.entities.EventoMaterial.delete(id);
    loadMaterials();
  };

  if (loading) return <div className="flex justify-center py-10"><div className="w-5 h-5 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>;

  const totalNeeded = materials.reduce((a, m) => a + (m.quantity_needed || 0), 0);
  const totalAvailable = materials.reduce((a, m) => a + (m.quantity_available || 0), 0);
  const pct = totalNeeded > 0 ? Math.round((totalAvailable / totalNeeded) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Summary */}
      {materials.length > 0 && (
        <div className="bg-black/20 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-sans text-[11px] text-white/40">Inventario</p>
            <p className="font-sans font-bold text-white text-[14px]">{totalAvailable} / {totalNeeded} items</p>
          </div>
          <div className="text-right">
            <span className="font-serif font-black text-ndfm-gold text-[22px]">{pct}%</span>
            <div className="h-2 w-24 bg-black/30 rounded-full mt-1 overflow-hidden">
              <div className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-green-400' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
          </div>
        </div>
      )}

      {isAdmin && (
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light">
          <Plus size={14} /> Agregar Material
        </button>
      )}

      {showForm && (
        <div className="bg-black/20 border border-ndfm-gold/20 rounded-2xl p-4 space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre del material *"
            className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/30 mb-1">Necesarios</label>
              <input type="number" min="1" value={form.quantity_needed} onChange={e => setForm({ ...form, quantity_needed: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/30 mb-1">Disponibles</label>
              <input type="number" min="0" value={form.quantity_available} onChange={e => setForm({ ...form, quantity_available: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/30 mb-1">Responsable</label>
              <input value={form.responsible_name} onChange={e => setForm({ ...form, responsible_name: e.target.value })}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="font-sans text-[11px] text-white/40 px-3 py-2">Cancelar</button>
            <button onClick={addMaterial} className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-lg font-sans font-bold text-[11px]">Agregar</button>
          </div>
        </div>
      )}

      {materials.length === 0 ? (
        <div className="text-center py-8">
          <Package size={32} className="text-white/10 mx-auto mb-3" />
          <p className="font-sans text-[12px] text-white/25">Sin materiales registrados</p>
        </div>
      ) : materials.map(m => (
        <div key={m.id} className={`p-4 rounded-xl border ${m.status === 'completo' ? 'bg-green-500/5 border-green-500/15' : m.status === 'parcial' ? 'bg-amber-500/5 border-amber-500/15' : 'bg-white/3 border-white/8'}`}>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="font-sans font-medium text-white/80 text-[13px]">{m.name}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="font-sans text-[10px] text-white/30">{m.quantity_available}/{m.quantity_needed}</span>
                {m.responsible_name && <span className="font-sans text-[10px] text-ndfm-gold/50">→ {m.responsible_name}</span>}
                <span className={`font-sans text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${m.status === 'completo' ? 'bg-green-500/15 text-green-400' : m.status === 'parcial' ? 'bg-amber-500/15 text-amber-400' : 'bg-red-500/15 text-red-400'}`}>{m.status}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="number" min="0" value={m.quantity_available} onChange={e => updateQuantity(m.id, parseInt(e.target.value) || 0)}
                className="w-14 px-2 py-1 bg-black/30 border border-white/10 rounded-lg text-white text-center font-sans text-[12px] focus:border-ndfm-gold outline-none" />
              {isAdmin && <button onClick={() => deleteMaterial(m.id)} className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400"><Trash2 size={12} /></button>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}