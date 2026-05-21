import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Search, User, Mail, Shield, Award, ChevronDown, UserPlus, MoreHorizontal, Ban, CheckCircle2, Clock } from "lucide-react";
import MasterAdminActions from "./MasterAdminActions";
import SelectionSheet from "@/components/ui/SelectionSheet";
import { toast } from "@/components/ui/use-toast";
import { SUPER_ADMIN_EMAILS, getEffectiveRole } from "@/lib/roles";

export default function UserManagement({ users, onRefresh }) {
  const { user: currentUser } = useAuth();
  const isSuperAdmin = ['super_admin', 'master_admin'].includes(currentUser?.role) || SUPER_ADMIN_EMAILS.includes(currentUser?.email);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_date");
  const [expandedUser, setExpandedUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  const [showInvite, setShowInvite] = useState(false);

  // Normalize roles for display — super admin emails always show as super_admin
  const normalizedUsers = users.map(u => SUPER_ADMIN_EMAILS.includes(u.email) && u.role !== 'super_admin' 
    ? { ...u, role: 'super_admin' } : u);

  const pendingCount = normalizedUsers.filter(u => u.status === 'pending_approval').length;

  const filtered = normalizedUsers
    .filter(u => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && (u.status || 'active') !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return u.full_name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "points") return (b.points || 0) - (a.points || 0);
      return new Date(b.created_date) - new Date(a.created_date);
    });

  const handleRoleChange = async (userId, newRole) => {
    await base44.entities.User.update(userId, { role: newRole });
    onRefresh();
  };

  const handleApproveUser = async (userId) => {
    await base44.entities.User.update(userId, {
      status: 'active',
      approved_by: currentUser?.email,
      approved_date: new Date().toISOString(),
    });
    onRefresh();
  };

  const handleRejectUser = async (userId) => {
    await base44.entities.User.update(userId, { status: 'blocked', suspended_reason: 'Registro rechazado' });
    onRefresh();
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    await base44.users.inviteUser(inviteEmail, inviteRole);
    toast({ title: "Invitación enviada", description: `Se envió una invitación a ${inviteEmail}.` });
    setInviteEmail("");
    setShowInvite(false);
  };

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full pl-11 pr-4 py-3 bg-ndfm-surface border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none"
          />
        </div>
        <div className="flex gap-2 shrink-0">
          {["all", "super_admin", "master_admin", "admin", "pastor", "lider", "user"].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`font-sans text-[11px] font-bold px-4 py-2 rounded-full border transition-all ${
                roleFilter === r ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/50 border-white/10 hover:border-white/30"
              }`}
            >
              {r === "all" ? "Todos" : r === "super_admin" ? "Super" : r === "master_admin" ? "Master" : r === "admin" ? "Admin" : r === "pastor" ? "Pastor" : r === "lider" ? "Líder" : "Miembro"}
            </button>
          ))}
        </div>
        <button onClick={() => setShowInvite(!showInvite)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold-light transition-colors shrink-0">
          <UserPlus size={14} /> Invitar
        </button>
      </div>

      {/* Status filter bar */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {[
          { key: "all", label: "Todos", icon: null },
          { key: "pending_approval", label: `Pendientes (${pendingCount})`, icon: Clock, color: pendingCount > 0 ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : "" },
          { key: "active", label: "Activos", icon: CheckCircle2 },
          { key: "suspended", label: "Suspendidos", icon: Ban },
          { key: "blocked", label: "Bloqueados", icon: Ban },
        ].map(s => (
          <button key={s.key} onClick={() => setStatusFilter(s.key)}
            className={`flex items-center gap-1.5 font-sans text-[11px] font-bold px-3.5 py-2 rounded-full border transition-all shrink-0 ${
              statusFilter === s.key
                ? (s.color || "bg-ndfm-gold text-ndfm-dark border-ndfm-gold")
                : "text-white/50 border-white/10 hover:border-white/30"
            }`}>
            {s.icon && <s.icon size={12} />} {s.label}
          </button>
        ))}
      </div>

      {/* Invite form */}
      {showInvite && (
        <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block font-sans text-[11px] text-white/50 mb-1">Correo del invitado</label>
            <input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="email@ejemplo.com" className="w-full px-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-ndfm-gold" />
          </div>
          <div>
            <SelectionSheet
              label="Rol"
              value={inviteRole}
              onChange={setInviteRole}
              options={[
                { value: "user", label: "Miembro" },
                { value: "leader", label: "Líder" },
                { value: "admin", label: "Admin" },
              ]}
            />
          </div>
          <button onClick={handleInvite} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-6 py-2.5 rounded-xl hover:bg-ndfm-gold-light">Enviar</button>
        </div>
      )}

      {/* Sort */}
      <div className="flex items-center gap-3 mb-4">
        <span className="font-sans text-[11px] text-white/40">{filtered.length} usuarios</span>
        <button onClick={() => setSortBy(sortBy === "created_date" ? "points" : "created_date")} className="font-sans text-[11px] text-ndfm-gold flex items-center gap-1 hover:underline">
          Ordenar: {sortBy === "created_date" ? "Más recientes" : "Más puntos"} <ChevronDown size={12} />
        </button>
      </div>

      {/* User list */}
      <div className="space-y-2">
        {filtered.map(u => (
          <div key={u.id} className="bg-ndfm-surface border border-white/8 rounded-xl hover:border-ndfm-gold/20 transition-all">
            <div className="flex items-center gap-4 p-4 cursor-pointer" onClick={() => setExpandedUser(expandedUser === u.id ? null : u.id)}>
              <div className="w-10 h-10 rounded-full bg-ndfm-gold/10 flex items-center justify-center shrink-0 overflow-hidden">
                {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover" /> : <User size={16} className="text-ndfm-gold" />}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-serif font-bold text-white text-[15px] truncate">{u.full_name || "Sin nombre"}</h4>
                <p className="font-sans text-[11px] text-white/40 truncate">{u.email}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {u.status === 'pending_approval' && (
                  <div className="flex gap-1.5">
                    <button onClick={(e) => { e.stopPropagation(); handleApproveUser(u.id); }}
                      className="flex items-center gap-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-sans text-[10px] font-bold px-3 py-1 rounded-full hover:bg-emerald-500/25 transition-colors">
                      <CheckCircle2 size={10} /> Aprobar
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleRejectUser(u.id); }}
                      className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 font-sans text-[10px] font-bold px-3 py-1 rounded-full hover:bg-red-500/20 transition-colors">
                      <Ban size={10} /> Rechazar
                    </button>
                  </div>
                )}
                <span className={`font-sans text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                  u.status === 'pending_approval' ? "bg-amber-500/15 text-amber-400" :
                  u.role === "super_admin" ? "bg-purple-500/20 text-purple-400" :
                  u.role === "master_admin" ? "bg-ndfm-gold/20 text-ndfm-gold" :
                  u.role === "admin" ? "bg-red-500/15 text-red-400" :
                  ["pastor","lider"].includes(u.role) ? "bg-blue-500/15 text-blue-400" :
                  "bg-white/5 text-white/50"
                }`}>
                  {u.status === 'pending_approval' ? 'pendiente' : u.role || "user"}
                  {u.status === 'suspended' && <Ban size={10} className="inline ml-1 text-amber-400" />}
                  {u.status === 'blocked' && <Ban size={10} className="inline ml-1 text-red-400" />}
                </span>
                <div className="text-right hidden sm:block">
                  <p className="font-sans text-[11px] text-ndfm-gold font-bold">{u.points || 0} pts</p>
                  <p className="font-sans text-[10px] text-white/30">{u.streak || 0}🔥</p>
                </div>
                <MoreHorizontal size={16} className="text-white/30" />
              </div>
            </div>
            
            {expandedUser === u.id && (
              <div className="px-4 pb-4 pt-0 border-t border-white/5">
                <div className="flex flex-wrap gap-3 mt-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-sans text-[11px] text-white/50">Cambiar rol:</span>
                    {(isSuperAdmin ? ["user", "lider", "pastor", "admin", "super_admin"] : ["user", "lider", "pastor", "admin"]).map(r => (
                      <button
                        key={r}
                        onClick={() => handleRoleChange(u.id, r)}
                        disabled={u.role === r}
                        className={`font-sans text-[10px] font-bold px-3 py-1 rounded-full transition-colors ${
                          u.role === r ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/50 hover:bg-white/10"
                        }`}
                      >
                        {r === "super_admin" ? "Super Admin" : r}
                      </button>
                    ))}
                  </div>
                  {isSuperAdmin && <MasterAdminActions targetUser={u} currentUser={currentUser} onRefresh={onRefresh} />}
                  <a href={`mailto:${u.email}`} className="font-sans text-[11px] text-ndfm-gold hover:underline flex items-center gap-1">
                    <Mail size={12} /> Contactar
                  </a>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-black/20 rounded-lg p-2">
                    <p className="font-sans text-[10px] text-white/40">Registrado</p>
                    <p className="font-sans text-[11px] text-white/80 font-bold">{new Date(u.created_date).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-black/20 rounded-lg p-2">
                    <p className="font-sans text-[10px] text-white/40">Puntos</p>
                    <p className="font-sans text-[11px] text-ndfm-gold font-bold">{u.points || 0}</p>
                  </div>
                  <div className="bg-black/20 rounded-lg p-2">
                    <p className="font-sans text-[10px] text-white/40">Racha</p>
                    <p className="font-sans text-[11px] text-orange-400 font-bold">{u.streak || 0} días</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}