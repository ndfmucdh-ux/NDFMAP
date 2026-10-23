import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { AlertTriangle, Bell, CheckCircle2, Info, Plus, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const SEVERITY_STYLES = {
  info: { icon: Info, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  warning: { icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
  urgent: { icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
};
const TYPE_LABELS = {
  inactividad: "Inactividad", seguimiento: "Seguimiento", nuevo_creyente: "Nuevo Creyente",
  crisis: "Crisis", celebracion: "Celebración", mentoria: "Mentoría", bienvenida: "Bienvenida",
};

export default function PersonAlertsTab({ alerts, personEmail, personName, onRefresh }) {
  const [showNew, setShowNew] = useState(false);
  const [newAlert, setNewAlert] = useState({ type: "seguimiento", severity: "info", message: "" });
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!newAlert.message) return;
    setSaving(true);
    await base44.entities.PastoralAlert.create({
      user_email: personEmail,
      user_name: personName,
      ...newAlert,
    });
    setShowNew(false);
    setNewAlert({ type: "seguimiento", severity: "info", message: "" });
    setSaving(false);
    onRefresh?.();
  };

  const handleResolve = async (alert) => {
    await base44.entities.PastoralAlert.update(alert.id, { status: "resuelta", resolved_at: new Date().toISOString() });
    onRefresh?.();
  };

  const pending = (alerts || []).filter(a => a.status === "pendiente" || a.status === "en_proceso");
  const resolved = (alerts || []).filter(a => a.status === "resuelta" || a.status === "descartada");

  return (
    <div className="space-y-4">
      <button onClick={() => setShowNew(true)}
        className="w-full min-h-11 flex items-center justify-center gap-2 px-3 py-2.5 border border-dashed border-calm-line rounded-xl text-calm-sage font-body text-xs font-semibold hover:border-calm-sage transition-colors">
        <Plus size={12} /> Nueva Alerta Pastoral
      </button>

      {showNew && (
        <div className="bg-white/3 border border-ndfm-gold/20 rounded-xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-sans text-[11px] font-bold text-ndfm-gold">Nueva Alerta</span>
            <button onClick={() => setShowNew(false)}><X size={14} className="text-white/30" /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NativeSelect value={newAlert.type} onChange={e => setNewAlert({ ...newAlert, type: e.target.value })}
              className="bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-[12px] focus:outline-none">
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </NativeSelect>
            <NativeSelect value={newAlert.severity} onChange={e => setNewAlert({ ...newAlert, severity: e.target.value })}
              className="bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-[12px] focus:outline-none">
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="urgent">Urgente</option>
            </NativeSelect>
          </div>
          <textarea value={newAlert.message} onChange={e => setNewAlert({ ...newAlert, message: e.target.value })}
            placeholder="Describe la alerta..." rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white font-sans text-[12px] focus:outline-none resize-none" />
          <button onClick={handleCreate} disabled={saving}
            className="w-full bg-ndfm-gold text-ndfm-dark font-sans text-[12px] font-bold py-2 rounded-lg hover:bg-ndfm-gold-light transition-all">
            {saving ? "Guardando..." : "Crear Alerta"}
          </button>
        </div>
      )}

      {pending.length > 0 && (
        <div>
          <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Pendientes ({pending.length})</p>
          <div className="space-y-2">
            {pending.map(alert => {
              const style = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.info;
              const Icon = style.icon;
              return (
                <div key={alert.id} className={`${style.bg} border ${style.border} rounded-xl p-3`}>
                  <div className="flex items-start gap-2">
                    <Icon size={14} className={`${style.color} mt-0.5 shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                        <span className="font-sans text-[10px] font-bold text-white/50">{TYPE_LABELS[alert.type] || alert.type}</span>
                        <span className="font-sans text-[9px] text-white/25">
                          {alert.created_date ? formatDistanceToNow(new Date(alert.created_date), { addSuffix: true, locale: es }) : ""}
                        </span>
                      </div>
                      <p className="font-sans text-[12px] text-white/70">{alert.message}</p>
                    </div>
                    <button onClick={() => handleResolve(alert)} title="Marcar resuelta"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-calm-sand text-calm-sage transition-colors shrink-0">
                      <CheckCircle2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {resolved.length > 0 && (
        <div>
          <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2">Resueltas ({resolved.length})</p>
          <div className="space-y-1.5">
            {resolved.slice(0, 5).map(alert => (
              <div key={alert.id} className="flex items-center gap-2 py-1.5 opacity-50">
                <CheckCircle2 size={12} className="text-green-400 shrink-0" />
                <span className="font-sans text-[11px] text-white/40 line-through">{alert.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {pending.length === 0 && resolved.length === 0 && (
        <p className="text-white/30 font-sans text-[12px] text-center py-6">Sin alertas pastorales</p>
      )}
    </div>
  );
}