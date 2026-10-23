import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Award, Plus, Edit, Trash2, X, Zap, Star, BookOpen, Heart, Users, Shield, Gift } from "lucide-react";

const CATEGORY_CONFIG = {
  asistencia: { icon: "📅", label: "Asistencia", color: "bg-blue-500/15 text-blue-400" },
  servicio: { icon: "🤝", label: "Servicio", color: "bg-purple-500/15 text-purple-400" },
  lectura: { icon: "📖", label: "Lectura", color: "bg-emerald-500/15 text-emerald-400" },
  oracion: { icon: "🙏", label: "Oración", color: "bg-rose-500/15 text-rose-400" },
  comunidad: { icon: "👥", label: "Comunidad", color: "bg-cyan-500/15 text-cyan-400" },
  discipulado: { icon: "🎓", label: "Discipulado", color: "bg-amber-500/15 text-amber-400" },
  especial: { icon: "⭐", label: "Especial", color: "bg-yellow-500/15 text-yellow-400" },
};

export default function BadgeManager() {
  const [badges, setBadges] = useState([]);
  const [userBadges, setUserBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "asistencia", threshold: 1, points_reward: 50, icon: "⭐" });
  const [editingId, setEditingId] = useState(null);

  const loadData = async () => {
    const [b, ub] = await Promise.all([
      base44.entities.Badge.list("-created_date", 100),
      base44.entities.UserBadge.list("-created_date", 200)
    ]);
    setBadges(b);
    setUserBadges(ub);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async () => {
    if (!form.name) return;
    if (editingId) {
      await base44.entities.Badge.update(editingId, form);
    } else {
      await base44.entities.Badge.create(form);
    }
    setShowForm(false);
    setForm({ name: "", description: "", category: "asistencia", threshold: 1, points_reward: 50, icon: "⭐" });
    setEditingId(null);
    loadData();
  };

  const handleEdit = (b) => {
    setEditingId(b.id);
    setForm({ name: b.name, description: b.description || "", category: b.category, threshold: b.threshold || 1, points_reward: b.points_reward || 50, icon: b.icon || "⭐" });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este badge?")) return;
    await base44.entities.Badge.delete(id);
    loadData();
  };

  const getBadgeEarnedCount = (badgeId) => userBadges.filter(ub => ub.badge_id === badgeId).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif font-bold text-white text-[20px]">Sistema de Badges</h3>
          <p className="font-sans text-[13px] text-white/50 mt-1">{badges.length} badges creados · {userBadges.length} otorgados</p>
        </div>
        <button onClick={() => { setEditingId(null); setForm({ name: "", description: "", category: "asistencia", threshold: 1, points_reward: 50, icon: "⭐" }); setShowForm(true); }} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold-light transition-colors">
          <Plus size={14} /> Crear Badge
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map(b => {
            const cat = CATEGORY_CONFIG[b.category] || CATEGORY_CONFIG.especial;
            const earned = getBadgeEarnedCount(b.id);
            return (
              <div key={b.id} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 hover:border-ndfm-gold/20 transition-all group relative">
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(b)} className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20 text-white/50"><Edit size={12}/></button>
                  <button onClick={() => handleDelete(b.id)} className="p-1.5 bg-red-500/10 rounded-lg hover:bg-red-500/30 text-red-400"><Trash2 size={12}/></button>
                </div>
                <div className="text-[32px] mb-3">{b.icon || cat.icon}</div>
                <h4 className="font-serif font-bold text-white text-[16px] mb-1">{b.name}</h4>
                <p className="font-sans text-[12px] text-white/50 mb-3 line-clamp-2">{b.description}</p>
                <div className="flex items-center justify-between">
                  <span className={`font-sans text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${cat.color}`}>
                    {cat.label}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-sans text-[10px] text-ndfm-gold font-bold">+{b.points_reward} pts</span>
                    <span className="font-sans text-[10px] text-white/40">{earned} ganaron</span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {badges.length === 0 && (
            <div className="col-span-full text-center py-16 bg-ndfm-surface rounded-2xl border border-white/5">
              <Award size={40} className="text-white/15 mx-auto mb-4" />
              <p className="font-serif text-white/40">No hay badges creados. ¡Crea el primero!</p>
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{editingId ? "Editar" : "Crear"} Badge</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X size={20}/></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {["⭐", "🏆", "🔥", "💎", "👑", "🎯", "📖", "🙏", "❤️", "🤝", "🎓", "💪"].map(emoji => (
                  <button key={emoji} onClick={() => setForm({...form, icon: emoji})} className={`text-[24px] p-2 rounded-xl transition-colors ${form.icon === emoji ? "bg-ndfm-gold/20 border border-ndfm-gold/50" : "bg-white/5 border border-transparent hover:bg-white/10"}`}>
                    {emoji}
                  </button>
                ))}
              </div>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nombre del Badge *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] outline-none focus:border-ndfm-gold" />
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descripción..." rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold resize-none" />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-sans text-[10px] text-white/40 mb-1">Categoría</label>
                  <NativeSelect value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px]">
                    {Object.entries(CATEGORY_CONFIG).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </NativeSelect>
                </div>
                <div>
                  <label className="block font-sans text-[10px] text-white/40 mb-1">Umbral</label>
                  <input type="number" value={form.threshold} onChange={e => setForm({...form, threshold: parseInt(e.target.value) || 1})} className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] outline-none" />
                </div>
                <div>
                  <label className="block font-sans text-[10px] text-white/40 mb-1">Puntos</label>
                  <input type="number" value={form.points_reward} onChange={e => setForm({...form, points_reward: parseInt(e.target.value) || 0})} className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[12px] outline-none" />
                </div>
              </div>
              <button onClick={handleSave} className="w-full py-3.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] rounded-xl hover:bg-ndfm-gold-light transition-colors">
                {editingId ? "Guardar Cambios" : "Crear Badge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}