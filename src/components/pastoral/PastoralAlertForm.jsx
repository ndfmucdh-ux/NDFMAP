import { useState, useEffect } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import CareDialog from '@/components/pastoral/CareDialog';
import { X, Save, Search, Plus, UserPlus, Shield, AlertTriangle, Users } from "lucide-react";

const ALERT_TYPES = [
  { value: "seguimiento", label: "Seguimiento" },
  { value: "inactividad", label: "Inactividad" },
  { value: "nuevo_creyente", label: "Nuevo Creyente" },
  { value: "crisis", label: "Crisis" },
  { value: "celebracion", label: "Celebración" },
  { value: "mentoria", label: "Mentoría" },
  { value: "bienvenida", label: "Bienvenida" },
];

const SEVERITY_OPTIONS = [
  { value: "info", label: "Info", color: "bg-blue-500/15 text-blue-400 border-blue-500/25" },
  { value: "warning", label: "Atención", color: "bg-amber-500/15 text-amber-400 border-amber-500/25" },
  { value: "urgent", label: "Urgente", color: "bg-red-500/15 text-red-400 border-red-500/25" },
];

export default function PastoralAlertForm({ alert: existingAlert, onClose, onSaved }) {
  const isEdit = !!existingAlert?.id;
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [teamSearch, setTeamSearch] = useState("");
  const [relatedSearch, setRelatedSearch] = useState("");

  const [form, setForm] = useState({
    user_email: existingAlert?.user_email || "",
    user_name: existingAlert?.user_name || "",
    type: existingAlert?.type || "seguimiento",
    severity: existingAlert?.severity || "info",
    message: existingAlert?.message || "",
    notes: existingAlert?.notes || "",
    assigned_team: existingAlert?.assigned_team || [],
    related_users: existingAlert?.related_users || [],
    status: existingAlert?.status || "pendiente",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.User.list("-created_date", 500).then(users => {
      setAllUsers(users);
      setLoadingUsers(false);
    }).catch(() => setLoadingUsers(false));
  }, []);

  const leaders = allUsers.filter(u =>
    ["admin", "super_admin", "master_admin", "pastor", "lider", "pastoral_care", "mentor"].includes(u.role)
  );

  const handleSave = async () => {
    if (!form.message) return;
    setSaving(true);
    if (isEdit) {
      await base44.entities.PastoralAlert.update(existingAlert.id, form);
    } else {
      await base44.entities.PastoralAlert.create(form);
    }
    setSaving(false);
    onSaved();
  };

  const toggleTeamMember = (email) => {
    setForm(f => ({
      ...f,
      assigned_team: f.assigned_team.includes(email)
        ? f.assigned_team.filter(e => e !== email)
        : [...f.assigned_team, email]
    }));
  };

  const addRelatedUser = (user) => {
    if (form.related_users.some(r => r.email === user.email)) return;
    setForm(f => ({
      ...f,
      related_users: [...f.related_users, {
        email: user.email,
        name: user.full_name || user.profile_name || user.email,
        phone: user.phone || "",
        role: user.role || "user"
      }]
    }));
    setRelatedSearch("");
  };

  const removeRelatedUser = (email) => {
    setForm(f => ({
      ...f,
      related_users: f.related_users.filter(r => r.email !== email)
    }));
  };

  const filteredLeaders = leaders.filter(u => {
    if (!teamSearch) return true;
    const q = teamSearch.toLowerCase();
    return u.full_name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const filteredUsers = allUsers.filter(u => {
    if (!relatedSearch) return false;
    const q = relatedSearch.toLowerCase();
    return u.full_name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  }).slice(0, 8);

  return (
    <CareDialog title={isEdit ? 'Editar alerta' : 'Nueva alerta pastoral'} onClose={onClose}>
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-ndfm-surface z-10 rounded-t-3xl">
          <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
            <AlertTriangle size={18} className="text-ndfm-gold" />
            {isEdit ? "Editar Alerta" : "Nueva Alerta Pastoral"}
          </h3>
          <button type="button" onClick={onClose} aria-label="Cerrar alerta" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-ink"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Type + Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Tipo</label>
              <NativeSelect value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none">
                {ALERT_TYPES.map(t => <option key={t.value} value={t.value} className="bg-ndfm-dark">{t.label}</option>)}
              </NativeSelect>
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Severidad</label>
              <div className="flex gap-2">
                {SEVERITY_OPTIONS.map(s => (
                  <button key={s.value} onClick={() => setForm({ ...form, severity: s.value })}
                    className={`min-h-11 flex-1 whitespace-nowrap px-2 py-2 rounded-lg border text-xs font-semibold transition-colors ${form.severity === s.value ? s.color : "border-white/10 text-white/30"}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Miembro (Email)</label>
              <input value={form.user_email} onChange={e => setForm({ ...form, user_email: e.target.value })}
                placeholder="email@ejemplo.com" className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
            </div>
            <div>
              <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Nombre</label>
              <input value={form.user_name} onChange={e => setForm({ ...form, user_name: e.target.value })}
                placeholder="Nombre del miembro" className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Mensaje / Detalle *</label>
            <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
              rows={3} placeholder="Describe la situación..."
              className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold resize-none" />
          </div>

          {/* ═══ ASSIGNED TEAM (multi-select pastors/leaders) ═══ */}
          <div className="bg-black/20 border border-white/8 rounded-2xl p-4">
            <label className="flex items-center gap-2 font-sans text-[10px] text-ndfm-gold uppercase tracking-[2px] font-bold mb-3">
              <Shield size={12} /> Asignar Equipo de Seguimiento
            </label>

            {form.assigned_team.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {form.assigned_team.map(email => {
                  const u = allUsers.find(x => x.email === email);
                  return (
                    <span key={email} className="inline-flex items-center gap-1.5 bg-ndfm-gold/10 border border-ndfm-gold/20 px-2.5 py-1 rounded-full">
                      <span className="font-sans text-[11px] text-ndfm-gold font-bold">{u?.full_name || email}</span>
                      <button onClick={() => toggleTeamMember(email)} className="text-ndfm-gold/60 hover:text-red-400"><X size={10} /></button>
                    </span>
                  );
                })}
              </div>
            )}

            <div className="relative mb-2">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
              <input value={teamSearch} onChange={e => setTeamSearch(e.target.value)}
                placeholder="Buscar pastores / líderes..."
                className="w-full pl-9 pr-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] outline-none focus:border-ndfm-gold" />
            </div>

            <div className="max-h-[140px] overflow-y-auto space-y-1">
              {loadingUsers ? (
                <p className="font-sans text-[11px] text-white/25 text-center py-2">Cargando...</p>
              ) : filteredLeaders.map(u => (
                <button key={u.id} onClick={() => toggleTeamMember(u.email)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all ${
                    form.assigned_team.includes(u.email) ? "bg-ndfm-gold/15 border border-ndfm-gold/25" : "hover:bg-white/5 border border-transparent"
                  }`}>
                  <div className="w-6 h-6 rounded-full bg-ndfm-gold/10 flex items-center justify-center text-ndfm-gold font-sans text-[9px] font-bold overflow-hidden shrink-0">
                    {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover" /> : (u.full_name || u.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[12px] text-white/80 font-bold truncate">{u.full_name || u.email}</p>
                    <p className="font-sans text-[9px] text-white/30">{u.role}</p>
                  </div>
                  {form.assigned_team.includes(u.email) && <div className="w-4 h-4 bg-ndfm-gold rounded-full flex items-center justify-center text-ndfm-dark text-[8px] font-bold">✓</div>}
                </button>
              ))}
            </div>
          </div>

          {/* ═══ RELATED USERS (members for follow-up with full info) ═══ */}
          <div className="bg-black/20 border border-white/8 rounded-2xl p-4">
            <label className="flex items-center gap-2 font-sans text-[10px] text-purple-400 uppercase tracking-[2px] font-bold mb-3">
              <Users size={12} /> Perfiles Relacionados (Seguimiento)
            </label>

            {form.related_users.length > 0 && (
              <div className="space-y-2 mb-3">
                {form.related_users.map(ru => (
                  <div key={ru.email} className="flex items-center gap-3 bg-purple-500/8 border border-purple-500/15 rounded-xl px-3 py-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-[12px] text-white/80 font-bold truncate">{ru.name}</p>
                      <p className="font-sans text-[10px] text-white/40">{ru.email} · {ru.phone || "Sin tel."} · {ru.role}</p>
                    </div>
                    <button onClick={() => removeRelatedUser(ru.email)} className="text-red-400/50 hover:text-red-400"><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}

            <div className="relative">
              <UserPlus size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
              <input value={relatedSearch} onChange={e => setRelatedSearch(e.target.value)}
                placeholder="Buscar miembro para agregar..."
                className="w-full pl-9 pr-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[12px] outline-none focus:border-purple-400" />
            </div>

            {filteredUsers.length > 0 && (
              <div className="mt-2 max-h-[120px] overflow-y-auto space-y-1 border border-white/5 rounded-lg">
                {filteredUsers.map(u => (
                  <button key={u.id} onClick={() => addRelatedUser(u)}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-left transition-all">
                    <Plus size={12} className="text-purple-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-[12px] text-white/80 font-bold truncate">{u.full_name || u.email}</p>
                      <p className="font-sans text-[9px] text-white/30">{u.email} · {u.phone || "—"} · {u.role}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider mb-1.5">Notas internas</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={2} placeholder="Notas adicionales para el equipo..."
              className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold resize-none" />
          </div>
        </div>

        <div className="p-5 border-t border-white/10">
          <button onClick={handleSave} disabled={saving || !form.message}
            className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
            {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> {isEdit ? "Guardar Cambios" : "Crear Alerta"}</>}
          </button>
        </div>
      </div>
    </CareDialog>
  );
}