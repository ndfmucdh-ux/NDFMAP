import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Plus, Trash2, UserCheck, X } from "lucide-react";
import { toast } from "sonner";

export default function CasaMembers({ casa }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "miembro" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, [casa.id]);
  const load = async () => {
    const data = await base44.entities.CasaMiembro.filter({ casa_id: casa.id }, "-created_date", 200);
    setMembers(data);
    setLoading(false);
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      await base44.entities.CasaMiembro.create({ ...form, casa_id: casa.id, casa_leader_email: casa.leader_email || "", joined_date: new Date().toISOString().split("T")[0] });
      await base44.entities.CasaDeVida.update(casa.id, { members_count: members.length + 1 });
      setForm({ name: "", email: "", phone: "", role: "miembro" });
      setShowAdd(false);
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo agregar el miembro. Intenta de nuevo.");
    }
    setSaving(false);
  };

  const handleRemove = async (m) => {
    if (!confirm(`¿Eliminar a ${m.name}?`)) return;
    try {
      await base44.entities.CasaMiembro.delete(m.id);
      await base44.entities.CasaDeVida.update(casa.id, { members_count: Math.max(0, members.length - 1) });
      load();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo eliminar el miembro.");
    }
  };

  const handleToggleStatus = async (m) => {
    try {
      await base44.entities.CasaMiembro.update(m.id, { status: m.status === "activo" ? "inactivo" : "activo" });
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
        <h3 className="font-serif font-bold text-white text-[18px]">Miembros ({members.filter(m => m.status === "activo").length} activos)</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full"><Plus size={12} /> Agregar</button>
      </div>

      {members.length === 0 ? <p className="text-white/40 font-sans text-[13px]">No hay miembros registrados.</p> : (
        <div className="space-y-2">
          {members.map(m => (
            <div key={m.id} className={`flex items-center gap-3 bg-ndfm-surface border rounded-xl p-3 ${m.status === "activo" ? "border-white/8" : "border-red-500/15 opacity-60"}`}>
              <div className="w-9 h-9 rounded-full bg-ndfm-gold/15 flex items-center justify-center shrink-0">
                <span className="font-sans text-[12px] font-bold text-ndfm-gold">{m.name?.charAt(0)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-bold text-white text-[13px] truncate">{m.name}</p>
                <p className="font-sans text-[10px] text-white/30">{m.email || "Sin email"} · {m.role}</p>
              </div>
              <button onClick={() => handleToggleStatus(m)} className={`p-1.5 rounded-full ${m.status === "activo" ? "bg-green-500/15 text-green-400" : "bg-white/5 text-white/30"}`}><UserCheck size={13} /></button>
              <button onClick={() => handleRemove(m)} className="p-1.5 rounded-full bg-red-500/10 text-red-400/60 hover:text-red-400"><Trash2 size={13} /></button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-2xl p-5 w-full max-w-[400px]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-serif font-bold text-white text-[16px]">Agregar Miembro</h4>
              <button onClick={() => setShowAdd(false)} className="text-white/40"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nombre completo *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Teléfono" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <NativeSelect value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none">
                <option value="miembro">Miembro</option>
                <option value="co-lider">Co-Líder</option>
                <option value="visitante">Visitante</option>
              </NativeSelect>
              <button onClick={handleAdd} disabled={saving || !form.name} className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl disabled:opacity-40">{saving ? "Guardando..." : "Agregar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}