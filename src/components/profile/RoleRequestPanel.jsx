import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, ShieldCheck, Users, Home, Heart, MessageSquare, Send, Clock, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import useTx from "@/components/conectar/useTx";
import { calmInput, calmPrimary, calmSecondary } from "@/components/conectar/connectStyles";
import ProfileCard from "@/components/profile/calm/ProfileCard";

const ROLES = [
  { id: "admin", es: "Administrador completo", en: "Full administrator", desEs: "Centro de comando, usuarios, reportes y configuración.", desEn: "Command center, users, reports and settings.", icon: Shield },
  { id: "group_leader", es: "Líder de grupo", en: "Group leader", desEs: "Grupos pequeños, asistencia y actividades.", desEn: "Small groups, attendance and activities.", icon: Users },
  { id: "casa_vida_leader", es: "Líder Casa de Vida", en: "Life House leader", desEs: "Casas de Vida, seguimiento y reportes.", desEn: "Life Houses, follow-up and reports.", icon: Home },
  { id: "mentor", es: "Mentor", en: "Mentor", desEs: "Mentoría, discipulado y seguimiento espiritual.", desEn: "Mentoring, discipleship and spiritual follow-up.", icon: Heart },
  { id: "pastoral_care", es: "Cuidado pastoral", en: "Pastoral care", desEs: "Atención pastoral, consejería y chat confidencial.", desEn: "Pastoral care, counseling and confidential chat.", icon: MessageSquare },
];
const STATUS_UI = {
  pending: { icon: Clock, es: "Pendiente", en: "Pending", cls: "text-calm-accent" },
  approved: { icon: CheckCircle2, es: "Aprobada", en: "Approved", cls: "text-calm-sage" },
  denied: { icon: XCircle, es: "Denegada", en: "Denied", cls: "text-destructive" },
};

export default function RoleRequestPanel({ user }) {
  const tx = useTx();
  const [requests, setRequests] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    base44.entities.RoleRequest.filter({ user_email: user.email }, "-created_date", 10).then(setRequests).catch(() => {});
  }, [user.email]);

  const currentRole = user.role || "user";
  const current = ROLES.find(r => r.id === currentRole);
  const canRequest = !requests.some(r => r.status === "pending") && currentRole === "user";

  const handleSubmit = async () => {
    if (!selectedRole || !reason.trim()) return;
    setSending(true);
    try {
      const res = await base44.functions.invoke("notifyRoleRequest", {
        action: "create",
        requestData: { user_email: user.email, user_name: user.profile_name || user.full_name, requested_role: selectedRole, reason: reason.trim(), status: "pending" },
      });
      if (res.data?.success) {
        setRequests([res.data.roleRequest, ...requests]);
        setShowForm(false); setSelectedRole(null); setReason("");
        toast.success(tx("Solicitud enviada.", "Request sent."));
      } else toast.error(tx("No se pudo enviar la solicitud.", "Could not send the request."));
    } catch (e) {
      console.error(e);
      toast.error(tx("No se pudo enviar la solicitud.", "Could not send the request."));
    }
    setSending(false);
  };

  return (
    <ProfileCard icon={ShieldCheck} eyebrow={tx("Tu rol actual", "Your current role")} title={current ? tx(current.es, current.en) : currentRole === "user" ? tx("Miembro", "Member") : currentRole}>
      {canRequest && !showForm && (
        <button onClick={() => setShowForm(true)} className={`${calmSecondary} w-full`}>{tx("Solicitar un rol de servicio", "Request a service role")}</button>
      )}

      {showForm && (
        <div className="space-y-3">
          <div className="grid gap-2" role="radiogroup">
            {ROLES.map(role => {
              const Icon = role.icon;
              const active = selectedRole === role.id;
              return (
                <button key={role.id} role="radio" aria-checked={active} onClick={() => setSelectedRole(role.id)}
                  className={`flex min-h-14 items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${active ? "border-calm-sage bg-calm-sand" : "border-calm-line bg-calm-bg hover:border-calm-sage"}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-calm-paper text-calm-sage"><Icon size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-body text-[15px] font-semibold text-calm-ink">{tx(role.es, role.en)}</span>
                    <span className="block font-body text-xs text-calm-muted">{tx(role.desEs, role.desEn)}</span>
                  </span>
                  {active && <CheckCircle2 size={18} className="shrink-0 text-calm-sage" />}
                </button>
              );
            })}
          </div>
          {selectedRole && (
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} className={`${calmInput} resize-none`}
              placeholder={tx("Explica brevemente por qué solicitas este rol…", "Briefly explain why you are requesting this role…")} />
          )}
          <div className="flex gap-2">
            <button onClick={() => { setShowForm(false); setSelectedRole(null); }} className={`${calmSecondary} flex-1`}>{tx("Cancelar", "Cancel")}</button>
            <button onClick={handleSubmit} disabled={sending || !selectedRole || !reason.trim()} className={`${calmPrimary} flex-1`}>
              {sending ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-calm-paper border-t-transparent" /> : <><Send size={14} /> {tx("Enviar", "Send")}</>}
            </button>
          </div>
        </div>
      )}

      {requests.length > 0 && (
        <ul className="mt-4 divide-y divide-calm-line rounded-2xl border border-calm-line bg-calm-bg">
          {requests.map(req => {
            const role = ROLES.find(r => r.id === req.requested_role);
            const s = STATUS_UI[req.status] || STATUS_UI.pending;
            const Icon = s.icon;
            return (
              <li key={req.id} className="flex items-center gap-3 px-4 py-3">
                <Icon size={16} className={s.cls} />
                <span className="flex-1 font-body text-sm text-calm-ink">{role ? tx(role.es, role.en) : req.requested_role}</span>
                <span className={`font-body text-xs font-semibold ${s.cls}`}>{tx(s.es, s.en)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </ProfileCard>
  );
}