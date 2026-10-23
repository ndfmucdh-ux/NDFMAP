import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Plus, X, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function CasaFinances({ casa, user }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], type: "ofrenda", amount: "", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, [casa.id]);
  const load = async () => {
    const data = await base44.entities.CasaFinanciero.filter({ casa_id: casa.id }, "-date", 200);
    setRecords(data);
    setLoading(false);
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      await base44.entities.CasaFinanciero.create({ ...form, amount: Number(form.amount), casa_id: casa.id, recorded_by: user.email });
      setForm({ date: new Date().toISOString().split("T")[0], type: "ofrenda", amount: "", description: "" });
      setShowAdd(false);
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo registrar el movimiento. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const income = records.filter(r => r.type !== "gasto").reduce((s, r) => s + (r.amount || 0), 0);
  const expenses = records.filter(r => r.type === "gasto").reduce((s, r) => s + (r.amount || 0), 0);

  const TYPE_LABELS = { ofrenda: "Ofrenda", diezmo: "Diezmo", donacion: "Donación", gasto: "Gasto", otro: "Otro" };

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-white text-[18px]">Finanzas</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full"><Plus size={12} /> Registrar</button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-4 text-center">
          <TrendingUp size={18} className="text-green-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[20px]">${income.toFixed(2)}</p>
          <p className="font-sans text-[9px] text-green-400 uppercase tracking-wider">Ingresos</p>
        </div>
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 text-center">
          <TrendingDown size={18} className="text-red-400 mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[20px]">${expenses.toFixed(2)}</p>
          <p className="font-sans text-[9px] text-red-400 uppercase tracking-wider">Gastos</p>
        </div>
        <div className="bg-ndfm-gold/5 border border-ndfm-gold/20 rounded-xl p-4 text-center">
          <DollarSign size={18} className="text-ndfm-gold mx-auto mb-1" />
          <p className="font-serif font-bold text-white text-[20px]">${(income - expenses).toFixed(2)}</p>
          <p className="font-sans text-[9px] text-ndfm-gold uppercase tracking-wider">Balance</p>
        </div>
      </div>

      {/* Records */}
      <div className="space-y-2">
        {records.map(r => (
          <div key={r.id} className="flex items-center gap-3 bg-ndfm-surface border border-white/8 rounded-xl p-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${r.type === "gasto" ? "bg-red-500/15" : "bg-green-500/15"}`}>
              {r.type === "gasto" ? <TrendingDown size={13} className="text-red-400" /> : <TrendingUp size={13} className="text-green-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-bold text-white text-[12px]">{TYPE_LABELS[r.type]} {r.description && `— ${r.description}`}</p>
              <p className="font-sans text-[10px] text-white/30">{r.date}</p>
            </div>
            <span className={`font-sans font-bold text-[14px] ${r.type === "gasto" ? "text-red-400" : "text-green-400"}`}>
              {r.type === "gasto" ? "-" : "+"}${r.amount?.toFixed(2)}
            </span>
          </div>
        ))}
        {records.length === 0 && <p className="text-white/40 font-sans text-[13px]">No hay registros financieros.</p>}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl p-5 w-full max-w-[400px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-serif font-bold text-white text-[16px]">Registrar Movimiento</h4>
              <button onClick={() => setShowAdd(false)} className="text-white/40"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <NativeSelect value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                <option value="ofrenda">Ofrenda</option>
                <option value="diezmo">Diezmo</option>
                <option value="donacion">Donación</option>
                <option value="gasto">Gasto</option>
                <option value="otro">Otro</option>
              </NativeSelect>
              <input type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="Monto ($) *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descripción" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <button onClick={handleAdd} disabled={saving || !form.amount} className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl disabled:opacity-40">{saving ? "Guardando..." : "Registrar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}