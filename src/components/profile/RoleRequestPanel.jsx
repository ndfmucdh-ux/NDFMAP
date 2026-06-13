import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, ShieldCheck, Users, Home, Heart, MessageSquare, Send, Clock, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const ROLES = [
  { id: "admin", label: "Administrador Completo", desc: "Acceso total al Centro de Comando, usuarios, reportes y configuración.", icon: Shield, color: "from-amber-500 to-orange-600" },
  { id: "group_leader", label: "Líder de Grupo", desc: "Gestión de grupos pequeños, asistencia y actividades comunitarias.", icon: Users, color: "from-blue-500 to-indigo-600" },
  { id: "casa_vida_leader", label: "Líder Casa de Vida", desc: "Administración de Casas de Vida, seguimiento de miembros y reportes.", icon: Home, color: "from-emerald-500 to-teal-600" },
  { id: "mentor", label: "Mentor", desc: "Mentoría personalizada, sesiones de discipulado y seguimiento espiritual.", icon: Heart, color: "from-purple-500 to-violet-600" },
  { id: "pastoral_care", label: "Cuidado Pastoral", desc: "Atención pastoral, consejería y chat pastoral confidencial.", icon: MessageSquare, color: "from-rose-500 to-pink-600" },
];

export default function RoleRequestPanel({ user }) {
  const [requests, setRequests] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    base44.entities.RoleRequest.filter({ user_email: user.email }, "-created_date", 10)
      .then(setRequests).catch(() => {});
  }, [user.email]);

  const currentRole = user.role || "user";
  const hasPendingRequest = requests.some(r => r.status === "pending");

  const handleSubmit = async () => {
    if (!selectedRole || !reason.trim()) return;
    setSending(true);
    try {
      const res = await base44.functions.invoke("notifyRoleRequest", {
        action: "create",
        requestData: {
          user_email: user.email,
          user_name: user.profile_name || user.full_name,
          requested_role: selectedRole,
          reason: reason.trim(),
          status: "pending"
        }
      });
      if (res.data?.success) {
        setRequests([res.data.roleRequest, ...requests]);
        setShowForm(false);
        setSelectedRole(null);
        setReason("");
        toast.success("Solicitud enviada.");
      } else {
        toast.error("No se pudo enviar la solicitud. Intenta de nuevo.");
      }
    } catch (e) {
      console.error(e);
      toast.error("No se pudo enviar la solicitud. Intenta de nuevo.");
    }
    setSending(false);
  };

  const STATUS_UI = {
    pending: { icon: Clock, color: "text-amber-400", bg: "bg-amber-400/10 border-amber-400/20", label: "Pendiente" },
    approved: { icon: CheckCircle2, color: "text-green-400", bg: "bg-green-400/10 border-green-400/20", label: "Aprobada" },
    denied: { icon: XCircle, color: "text-red-400", bg: "bg-red-400/10 border-red-400/20", label: "Denegada" },
  };

  return (
    <div className="bg-black/20 border border-white/5 rounded-3xl p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
          <ShieldCheck size={18} className="text-ndfm-gold" /> Nivel de Acceso
        </h3>
        {!hasPendingRequest && currentRole === "user" && (
          <button onClick={() => setShowForm(!showForm)}
            className="font-sans text-[11px] font-bold bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/30 px-4 py-2 rounded-full hover:bg-ndfm-gold/25 transition-colors">
            Solicitar Rol
          </button>
        )}
      </div>

      {/* Current Role */}
      <div className="flex items-center gap-4 bg-white/[0.04] border border-white/[0.08] rounded-2xl p-4 mb-5">
        <div className="w-12 h-12 rounded-xl bg-ndfm-gold/15 border border-ndfm-gold/25 flex items-center justify-center">
          <Shield size={20} className="text-ndfm-gold" />
        </div>
        <div>
          <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">Tu rol actual</p>
          <p className="font-sans font-bold text-white text-[15px]">
            {ROLES.find(r => r.id === currentRole)?.label || (currentRole === "user" ? "Miembro" : currentRole)}
          </p>
        </div>
      </div>

      {/* Request form */}
      {showForm && (
        <div className="space-y-4 mb-6">
          <p className="font-sans text-[12px] text-white/50">Selecciona el rol que deseas solicitar:</p>
          <div className="grid gap-2">
            {ROLES.filter(r => r.id !== currentRole).map(role => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button key={role.id} onClick={() => setSelectedRole(role.id)}
                  className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-all ${
                    isSelected ? "bg-ndfm-gold/10 border-ndfm-gold/30" : "bg-white/[0.02] border-white/[0.06] hover:border-white/15"
                  }`}>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center shrink-0 shadow-md`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-sans font-bold text-[13px] ${isSelected ? "text-ndfm-gold" : "text-white/80"}`}>{role.label}</p>
                    <p className="font-sans text-[11px] text-white/40 leading-relaxed">{role.desc}</p>
                  </div>
                  {isSelected && <CheckCircle2 size={18} className="text-ndfm-gold shrink-0" />}
                </button>
              );
            })}
          </div>
          {selectedRole && (
            <>
              <textarea
                value={reason} onChange={e => setReason(e.target.value)}
                placeholder="Explica brevemente por qué solicitas este rol..."
                rows={3}
                className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none placeholder:text-white/25"
              />
              <button onClick={handleSubmit} disabled={sending || !reason.trim()}
                className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] hover:bg-ndfm-gold-light transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={14} /> Enviar Solicitud</>}
              </button>
            </>
          )}
        </div>
      )}

      {/* Request history */}
      {requests.length > 0 && (
        <div className="space-y-2">
          <p className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-wider mb-3">Historial de solicitudes</p>
          {requests.map(req => {
            const role = ROLES.find(r => r.id === req.requested_role);
            const statusUI = STATUS_UI[req.status] || STATUS_UI.pending;
            const StatusIcon = statusUI.icon;
            return (
              <div key={req.id} className={`flex items-center gap-3 p-3 rounded-xl border ${statusUI.bg}`}>
                <StatusIcon size={16} className={statusUI.color} />
                <div className="flex-1 min-w-0">
                  <p className="font-sans font-semibold text-[12px] text-white/80">{role?.label || req.requested_role}</p>
                  <p className="font-sans text-[10px] text-white/35">{statusUI.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}