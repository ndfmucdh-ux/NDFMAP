import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Plus, X, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const SEV_COLORS = { baja: "bg-blue-500/15 text-blue-400 border-blue-500/30", media: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30", alta: "bg-orange-500/15 text-orange-400 border-orange-500/30", critica: "bg-red-500/15 text-red-400 border-red-500/30" };
const TYPE_LABELS = { emergencia_medica: "Emergencia Médica", conflicto: "Conflicto", dano_propiedad: "Daño a Propiedad", seguridad: "Seguridad", otro: "Otro" };
const STATUS_LABELS = { abierto: "Abierto", en_proceso: "En Proceso", cerrado: "Cerrado" };

export default function CasaIncidents({ casa, user }) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], type: "otro", severity: "baja", description: "", persons_involved: "", action_taken: "", follow_up_needed: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, [casa.id]);
  const load = async () => {
    const data = await base44.entities.CasaIncidente.filter({ casa_id: casa.id }, "-date", 100);
    setIncidents(data);
    setLoading(false);
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      await base44.entities.CasaIncidente.create({ ...form, casa_id: casa.id, reported_by: user.email });
      setForm({ date: new Date().toISOString().split("T")[0], type: "otro", severity: "baja", description: "", persons_involved: "", action_taken: "", follow_up_needed: false });
      setShowAdd(false);
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo enviar el reporte. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const updateStatus = async (inc, status) => {
    try {
      await base44.entities.CasaIncidente.update(inc.id, { status });
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo actualizar el estado.");
    }
  };

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-white text-[18px]">Reportes de Incidentes</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-red-500/20 text-red-400 font-sans font-bold text-[11px] px-4 py-2 rounded-full border border-red-500/30"><Plus size={12} /> Nuevo Incidente</button>
      </div>

      {incidents.length === 0 ? <p className="text-white/40 font-sans text-[13px]">No hay incidentes reportados. ¡Excelente!</p> : (
        <div className="space-y-3">
          {incidents.map(inc => (
            <div key={inc.id} className="bg-ndfm-surface border border-white/10 rounded-xl p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} className={`${inc.severity === "critica" || inc.severity === "alta" ? "text-red-400" : "text-yellow-400"}`} />
                  <span className="font-sans font-bold text-white text-[13px]">{TYPE_LABELS[inc.type]}</span>
                  <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full border ${SEV_COLORS[inc.severity]}`}>{inc.severity}</span>
                </div>
                <NativeSelect value={inc.status} onChange={e => updateStatus(inc, e.target.value)} className="bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[10px] px-2 py-1 focus:border-ndfm-gold outline-none">
                  <option value="abierto">Abierto</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="cerrado">Cerrado</option>
                </NativeSelect>
              </div>
              <p className="font-sans text-white/60 text-[12px] mb-1">{inc.description}</p>
              {inc.persons_involved && <p className="font-sans text-[10px] text-white/30">Involucrados: {inc.persons_involved}</p>}
              {inc.action_taken && <p className="font-sans text-[10px] text-white/30">Acción: {inc.action_taken}</p>}
              <p className="font-sans text-[9px] text-white/20 mt-2">{inc.date} · {inc.follow_up_needed ? "⚠️ Requiere seguimiento" : ""}</p>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-ndfm-surface border border-red-500/30 rounded-2xl p-5 w-full max-w-[480px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-serif font-bold text-white text-[16px]">Reportar Incidente</h4>
              <button onClick={() => setShowAdd(false)} className="text-white/40"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <NativeSelect value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  {Object.entries(TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
                </NativeSelect>
                <NativeSelect value={form.severity} onChange={e => setForm({...form, severity: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                  <option value="critica">Crítica</option>
                </NativeSelect>
              </div>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descripción detallada *" rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <input value={form.persons_involved} onChange={e => setForm({...form, persons_involved: e.target.value})} placeholder="Personas involucradas" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <textarea value={form.action_taken} onChange={e => setForm({...form, action_taken: e.target.value})} placeholder="Acción tomada" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <label className="flex items-center gap-2 text-white/60 font-sans text-[12px]">
                <input type="checkbox" checked={form.follow_up_needed} onChange={e => setForm({...form, follow_up_needed: e.target.checked})} className="rounded" />
                Requiere seguimiento pastoral
              </label>
              <button onClick={handleAdd} disabled={saving || !form.description} className="w-full py-3 bg-red-500 text-white font-sans font-bold text-[13px] rounded-xl disabled:opacity-40">{saving ? "Guardando..." : "Enviar Reporte"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}