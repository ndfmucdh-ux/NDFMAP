import { useState, useEffect } from "react";
import { Plus, Check, UserPlus, Users, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function EventChecklistPanel({ eventoId, isAdmin, user }) {
  const [checklist, setChecklist] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ user_name: "", user_email: "", role: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadChecklist(); }, [eventoId]);

  const loadChecklist = async () => {
    setLoading(true);
    const res = await base44.entities.EventoChecklist.filter({ evento_id: eventoId }, "-created_date", 300);
    setChecklist(res);
    setLoading(false);
  };

  const addPerson = async () => {
    if (!addForm.user_name) return;
    await base44.entities.EventoChecklist.create({
      evento_id: eventoId,
      user_name: addForm.user_name,
      user_email: addForm.user_email,
      role: addForm.role,
      confirmed: false
    });
    setAddForm({ user_name: "", user_email: "", role: "" });
    setShowAdd(false);
    loadChecklist();
  };

  const toggleConfirm = async (item) => {
    const newConfirmed = !item.confirmed;
    await base44.entities.EventoChecklist.update(item.id, {
      confirmed: newConfirmed,
      confirmed_at: newConfirmed ? new Date().toISOString() : ""
    });
    loadChecklist();
  };

  if (loading) return <div className="flex justify-center py-10"><div className="w-5 h-5 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>;

  const confirmed = checklist.filter(c => c.confirmed).length;
  const total = checklist.length;
  const pct = total > 0 ? Math.round((confirmed / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Summary */}
      {total > 0 && (
        <div className="bg-black/20 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-sans text-[11px] text-white/40">Confirmados</p>
            <p className="font-sans font-bold text-white text-[14px]">{confirmed} / {total}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadChecklist} className="text-white/20 hover:text-ndfm-gold"><RefreshCw size={14} /></button>
            <span className="font-serif font-black text-ndfm-gold text-[22px]">{pct}%</span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {isAdmin && (
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 font-sans text-[12px] font-bold text-ndfm-gold hover:text-ndfm-gold-light">
            <UserPlus size={14} /> Agregar persona
          </button>
        )}
      </div>

      {showAdd && (
        <div className="bg-black/20 border border-ndfm-gold/20 rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input value={addForm.user_name} onChange={e => setAddForm({ ...addForm, user_name: e.target.value })} placeholder="Nombre *"
              className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
            <input value={addForm.user_email} onChange={e => setAddForm({ ...addForm, user_email: e.target.value })} placeholder="Email"
              className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
          </div>
          <input value={addForm.role} onChange={e => setAddForm({ ...addForm, role: e.target.value })} placeholder="Rol (Ej: Ujier, Músico)"
            className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowAdd(false)} className="font-sans text-[11px] text-white/40 px-3 py-2">Cancelar</button>
            <button onClick={addPerson} className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-lg font-sans font-bold text-[11px]">Agregar</button>
          </div>
        </div>
      )}

      {total === 0 ? (
        <div className="text-center py-8">
          <Users size={32} className="text-white/10 mx-auto mb-3" />
          <p className="font-sans text-[12px] text-white/25">Aún no hay personas en el checklist</p>
        </div>
      ) : (
        <div className="space-y-2">
          {checklist.map(item => (
            <div key={item.id}
              className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${item.confirmed ? 'bg-green-500/8 border-green-500/15' : 'bg-white/3 border-white/8 hover:border-white/15'}`}
              onClick={() => (isAdmin || item.user_email === user?.email) && toggleConfirm(item)}>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${item.confirmed ? 'bg-green-500 border-green-500' : 'border-white/20'}`}>
                {item.confirmed && <Check size={14} className="text-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-sans font-medium text-[13px] ${item.confirmed ? 'text-green-400/70' : 'text-white/70'}`}>{item.user_name}</p>
                <div className="flex items-center gap-2">
                  {item.role && <span className="font-sans text-[10px] text-ndfm-gold/50">{item.role}</span>}
                  {item.confirmed && item.confirmed_at && (
                    <span className="font-sans text-[9px] text-green-400/40">✓ {new Date(item.confirmed_at).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}