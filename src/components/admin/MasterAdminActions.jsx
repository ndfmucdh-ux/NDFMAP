import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, Ban, Clock, Unlock, AlertTriangle, UserX } from "lucide-react";
import { SUPER_ADMIN_EMAILS } from "@/lib/roles";

export default function MasterAdminActions({ targetUser, currentUser, onRefresh }) {
  const [showConfirm, setShowConfirm] = useState(null);
  const [reason, setReason] = useState("");
  const [suspendDays, setSuspendDays] = useState(7);
  const [processing, setProcessing] = useState(false);

  const isSuperAdmin = ['super_admin', 'master_admin'].includes(currentUser?.role) || SUPER_ADMIN_EMAILS.includes(currentUser?.email);
  if (!isSuperAdmin) return null;
  if (SUPER_ADMIN_EMAILS.includes(targetUser.email)) return null; // Can't act on other super admins

  const handleAction = async (action) => {
    setProcessing(true);
    const updates = {};

    switch (action) {
      case 'suspend':
        const until = new Date();
        until.setDate(until.getDate() + suspendDays);
        updates.status = 'suspended';
        updates.suspended_until = until.toISOString();
        updates.suspended_reason = reason || 'Suspendido por administración';
        break;
      case 'block':
        updates.status = 'blocked';
        updates.suspended_reason = reason || 'Bloqueado por administración';
        break;
      case 'activate':
      case 'approve':
        updates.status = 'active';
        updates.suspended_until = '';
        updates.suspended_reason = '';
        if (action === 'approve') {
          updates.approved_by = currentUser?.email;
          updates.approved_date = new Date().toISOString();
        }
        break;
      case 'revoke_role':
        updates.role = 'user';
        break;
      case 'make_master':
        updates.role = 'master_admin';
        break;
    }

    await base44.entities.User.update(targetUser.id, updates);
    setShowConfirm(null);
    setReason("");
    setProcessing(false);
    onRefresh();
  };

  const actions = [
    { key: 'suspend', label: 'Suspender', icon: Clock, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', desc: 'Suspender temporalmente' },
    { key: 'block', label: 'Bloquear', icon: Ban, color: 'text-red-400 bg-red-500/10 border-red-500/20', desc: 'Bloquear permanentemente' },
    { key: 'activate', label: 'Reactivar', icon: Unlock, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', desc: 'Restaurar acceso' },
    { key: 'revoke_role', label: 'Revocar Rol', icon: UserX, color: 'text-orange-400 bg-orange-500/10 border-orange-500/20', desc: 'Volver a miembro' },
    { key: 'make_master', label: 'Master Admin', icon: Shield, color: 'text-ndfm-gold bg-ndfm-gold/10 border-ndfm-gold/20', desc: 'Asignar Master Admin' },
  ];

  return (
    <div className="mt-3 border-t border-white/5 pt-3">
      <p className="font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-2 flex items-center gap-1">
        <Shield size={10} /> Acciones Master Admin
      </p>

      {targetUser.status === 'suspended' && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 mb-2">
          <p className="font-sans text-[10px] text-amber-400">Suspendido: {targetUser.suspended_reason} {targetUser.suspended_until ? `hasta ${new Date(targetUser.suspended_until).toLocaleDateString()}` : ''}</p>
        </div>
      )}
      {targetUser.status === 'blocked' && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 mb-2">
          <p className="font-sans text-[10px] text-red-400">Bloqueado: {targetUser.suspended_reason}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {actions.map(a => {
          const Icon = a.icon;
          if (a.key === 'activate' && targetUser.status === 'active') return null;
          if (a.key === 'suspend' && targetUser.status === 'suspended') return null;
          if (a.key === 'block' && targetUser.status === 'blocked') return null;
          if (a.key === 'make_master' && targetUser.role === 'master_admin') return null;
          return (
            <button key={a.key} onClick={() => setShowConfirm(a.key)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-all hover:opacity-80 ${a.color}`}>
              <Icon size={11} /> {a.label}
            </button>
          );
        })}
      </div>

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="mt-3 bg-black/40 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-amber-400" />
            <p className="font-sans text-[12px] text-white font-bold">Confirmar: {actions.find(a => a.key === showConfirm)?.label}</p>
          </div>
          <p className="font-sans text-[11px] text-white/50 mb-3">Usuario: {targetUser.full_name || targetUser.email}</p>
          
          {showConfirm === 'suspend' && (
            <div className="mb-3">
              <label className="block font-sans text-[10px] text-white/40 mb-1">Días de suspensión</label>
              <input type="number" value={suspendDays} onChange={e => setSuspendDays(parseInt(e.target.value) || 7)} min={1} max={365}
                className="w-24 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white text-[12px] outline-none" />
            </div>
          )}
          
          {(showConfirm === 'suspend' || showConfirm === 'block') && (
            <div className="mb-3">
              <label className="block font-sans text-[10px] text-white/40 mb-1">Razón</label>
              <input value={reason} onChange={e => setReason(e.target.value)} placeholder="Razón..."
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white text-[12px] outline-none" />
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={() => handleAction(showConfirm)} disabled={processing} className="bg-red-500 text-white font-sans font-bold text-[11px] px-4 py-2 rounded-lg hover:bg-red-400 disabled:opacity-50">
              {processing ? "..." : "Confirmar"}
            </button>
            <button onClick={() => setShowConfirm(null)} className="bg-white/5 text-white/50 font-sans font-bold text-[11px] px-4 py-2 rounded-lg">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}