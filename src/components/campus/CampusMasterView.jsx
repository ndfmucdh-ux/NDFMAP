import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Building2, Users, MapPin, Activity, BarChart3, Eye, Edit2, Trash2, X } from "lucide-react";

export default function CampusMasterView({ campuses, onSelectCampus, onCampusDeleted, onCampusUpdated }) {
  const [editingCampus, setEditingCampus] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleting, setDeleting] = useState(null);

  const handleEdit = (c) => {
    setEditingCampus(c.id);
    setEditForm({ name: c.name || "", city: c.city || "", state: c.state || "", pastor_name: c.pastor_name || "", status: c.status || "active", code: c.code || "" });
  };

  const handleSaveEdit = async () => {
    if (!editingCampus) return;
    const updated = await base44.entities.Campus.update(editingCampus, editForm);
    onCampusUpdated?.(updated);
    setEditingCampus(null);
  };

  const handleDelete = async (c) => {
    if (!confirm(`¿Eliminar el campus "${c.name}" permanentemente?`)) return;
    setDeleting(c.id);
    await base44.entities.Campus.delete(c.id);
    onCampusDeleted?.(c.id);
    setDeleting(null);
  };
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      const users = await base44.entities.User.list("-created_date", 5000);
      const casas = await base44.entities.CasaDeVida.list("-created_date", 5000);
      const vols = await base44.entities.TurnoVoluntario.list("-created_date", 5000);
      
      const byC = {};
      campuses.forEach(c => {
        const cUsers = users.filter(u => u.campus_id === c.id);
        const cCasas = casas.filter(ca => ca.campus_id === c.id);
        const cVols = vols.filter(v => v.campus_id === c.id);
        byC[c.id] = { users: cUsers.length, casas: cCasas.length, vols: cVols.length };
      });
      setStats(byC);
      setLoading(false);
    };
    if (campuses.length > 0) loadStats();
    else setLoading(false);
  }, [campuses]);

  const totalUsers = Object.values(stats).reduce((s, v) => s + v.users, 0);
  const totalCasas = Object.values(stats).reduce((s, v) => s + v.casas, 0);

  return (
    <div className="space-y-6">
      {/* Aggregate Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Campus Activos", value: campuses.filter(c => c.status === 'active').length, icon: Building2, color: "text-ndfm-gold" },
          { label: "Total Miembros", value: totalUsers, icon: Users, color: "text-blue-400" },
          { label: "Casas de Vida", value: totalCasas, icon: MapPin, color: "text-emerald-400" },
          { label: "Total Voluntarios", value: Object.values(stats).reduce((s, v) => s + v.vols, 0), icon: Activity, color: "text-purple-400" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
              <Icon size={20} className={`${s.color} mb-2`} />
              <p className="font-sans text-[28px] font-black text-white">{loading ? "..." : s.value}</p>
              <p className="font-sans text-[11px] text-white/40">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Campus Grid */}
      <div>
        <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-4 flex items-center gap-2">
          <BarChart3 size={14} /> Todos los Campus
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campuses.map(c => (
            <div key={c.id} className="bg-ndfm-surface border border-white/8 rounded-2xl overflow-hidden hover:border-ndfm-gold/30 transition-all group">
              <div className="relative h-32">
                <img src={c.cover_url || "https://images.unsplash.com/photo-1438032005730-c779502df39b?w=800&q=80"} alt="" className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
                <span className={`absolute top-3 right-3 text-[9px] font-bold px-2 py-1 rounded-full ${c.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  {c.status === 'active' ? 'ACTIVO' : 'PENDIENTE'}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 border border-ndfm-gold/30 flex items-center justify-center shrink-0 overflow-hidden">
                    {c.logo_url ? <img src={c.logo_url} className="w-full h-full object-cover" /> : <Building2 size={16} className="text-ndfm-gold" />}
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-white text-[16px]">{c.name}</h4>
                    <p className="font-sans text-[11px] text-white/40">{c.city}, {c.state}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mb-3">
                  <span className="font-sans text-[11px] text-white/50"><strong className="text-white">{stats[c.id]?.users || 0}</strong> miembros</span>
                  <span className="font-sans text-[11px] text-white/50"><strong className="text-white">{stats[c.id]?.casas || 0}</strong> casas</span>
                  <span className="font-sans text-[11px] text-white/50"><strong className="text-white">{stats[c.id]?.vols || 0}</strong> voluntarios</span>
                </div>
                {c.pastor_name && <p className="font-sans text-[11px] text-ndfm-gold mb-3">Pastor: {c.pastor_name}</p>}
                <div className="flex gap-2">
                  <button onClick={() => onSelectCampus(c)} className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold/10 border border-ndfm-gold/30 text-ndfm-gold font-sans font-bold text-[12px] py-2.5 rounded-xl hover:bg-ndfm-gold/20 transition-colors">
                    <Eye size={14} /> Ver
                  </button>
                  <button onClick={() => handleEdit(c)} className="flex items-center justify-center gap-1 bg-white/5 border border-white/15 text-white/60 font-sans font-bold text-[11px] px-3 py-2.5 rounded-xl hover:bg-white/10 transition-colors">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => handleDelete(c)} disabled={deleting === c.id} className="flex items-center justify-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 font-sans font-bold text-[11px] px-3 py-2.5 rounded-xl hover:bg-red-500/20 transition-colors disabled:opacity-40">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Edit Campus Modal */}
      {editingCampus && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditingCampus(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[480px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif font-bold text-white text-[18px]">Editar Campus</h3>
              <button onClick={() => setEditingCampus(null)} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} placeholder="Nombre" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input value={editForm.city} onChange={e => setEditForm({...editForm, city: e.target.value})} placeholder="Ciudad" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
                <input value={editForm.state} onChange={e => setEditForm({...editForm, state: e.target.value})} placeholder="Estado" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              </div>
              <input value={editForm.pastor_name} onChange={e => setEditForm({...editForm, pastor_name: e.target.value})} placeholder="Nombre del Pastor" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none" />
              <div className="relative">
                <input value={editForm.code} onChange={e => setEditForm({...editForm, code: e.target.value.toUpperCase()})} placeholder="Código de Campus" className="w-full px-4 py-3 font-sans text-[13px] bg-black/30 border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none tracking-widest" type="password" autoComplete="off" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-sans text-[9px] text-white/25">Oculto</span>
              </div>
              <NativeSelect value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] bg-ndfm-surface border border-white/10 rounded-xl text-white focus:border-ndfm-gold outline-none">
                <option value="active">Activo</option>
                <option value="pending">Pendiente</option>
              </NativeSelect>
              <button onClick={handleSaveEdit} className="w-full py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light transition-all">Guardar Cambios</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}