import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { Utensils, Moon, Baby as BabyIcon, AlertTriangle, MessageCircle } from "lucide-react";
import { format } from "date-fns";

const ACTIVITY_TYPES = [
  { key: "feeding", icon: Utensils, label: "Alimentación", color: "text-sky-400", bg: "bg-sky-500/10" },
  { key: "diaper", icon: BabyIcon, label: "Pañal", color: "text-violet-400", bg: "bg-violet-500/10" },
  { key: "nap", icon: Moon, label: "Siesta", color: "text-indigo-400", bg: "bg-indigo-500/10" },
  { key: "incident", icon: AlertTriangle, label: "Incidente", color: "text-red-400", bg: "bg-red-500/10" },
  { key: "parent_alert", icon: MessageCircle, label: "Alerta Padres", color: "text-amber-400", bg: "bg-amber-500/10" },
];

export default function NurseryActivityLog({ children, logs, user, onRefresh }) {
  const [selectedChild, setSelectedChild] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const checkedIn = children.filter(c => c.status === "checked_in" && c.checkin_date === format(new Date(), "yyyy-MM-dd"));

  const handleLog = async () => {
    if (!selectedChild || !selectedAction) return;
    setSaving(true);
    const child = children.find(c => c.id === selectedChild);
    await base44.entities.NurseryLog.create({
      child_id: selectedChild, child_name: child?.child_name || "", action: selectedAction,
      notes, logged_by: user?.email || "sistema", timestamp: new Date().toISOString()
    });
    if (selectedAction === "parent_alert" && child?.parent_email) {
      base44.integrations.Core.SendEmail({
        to: child.parent_email, subject: `Alerta Guardería Awaken: ${child.child_name}`,
        body: `Hola ${child.parent_name},\n\n${notes || "Se requiere su presencia en la guardería."}\n\nGuardería Awaken`
      }).catch(() => {});
    }
    setSelectedChild(""); setSelectedAction(""); setNotes("");
    setSaving(false);
    onRefresh();
  };

  const recentLogs = logs.slice(0, 20);

  return (
    <div className="space-y-6">
      {/* Quick log form */}
      <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6">
        <h3 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-4">REGISTRAR ACTIVIDAD</h3>
        <NativeSelect value={selectedChild} onChange={e => setSelectedChild(e.target.value)}
          className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[13px] mb-3 focus:border-ndfm-gold outline-none">
          <option value="">Seleccionar niño...</option>
          {checkedIn.map(c => <option key={c.id} value={c.id}>{c.child_name}</option>)}
        </NativeSelect>
        <div className="grid grid-cols-5 gap-2 mb-3">
          {ACTIVITY_TYPES.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => setSelectedAction(t.key)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${selectedAction === t.key ? `${t.bg} border-white/20` : "bg-white/3 border-white/5 hover:border-white/15"}`}>
                <Icon size={16} className={selectedAction === t.key ? t.color : "text-white/30"} />
                <span className={`font-sans text-[9px] font-bold ${selectedAction === t.key ? t.color : "text-white/30"}`}>{t.label}</span>
              </button>
            );
          })}
        </div>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notas opcionales..."
          className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white font-sans text-[12px] mb-3 focus:border-ndfm-gold outline-none resize-none h-20" />
        <button onClick={handleLog} disabled={saving || !selectedChild || !selectedAction}
          className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] py-3 rounded-xl disabled:opacity-30 transition-all">
          {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin mx-auto" /> : "Registrar"}
        </button>
      </div>

      {/* Recent log timeline */}
      <div>
        <h3 className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-[3px] mb-4">HISTORIAL RECIENTE</h3>
        {recentLogs.length === 0 ? (
          <p className="text-white/20 font-sans text-[12px] text-center py-8">Sin actividad registrada</p>
        ) : (
          <div className="space-y-2">
            {recentLogs.map(log => {
              const type = ACTIVITY_TYPES.find(t => t.key === log.action) || ACTIVITY_TYPES[0];
              const Icon = type.icon;
              return (
                <div key={log.id} className="flex items-start gap-3 bg-white/[0.02] border border-white/5 rounded-xl p-3">
                  <div className={`w-8 h-8 rounded-lg ${type.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={14} className={type.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[12px] text-white/70"><span className="font-bold">{log.child_name}</span> — {type.label}</p>
                    {log.notes && <p className="font-sans text-[11px] text-white/40 mt-0.5">{log.notes}</p>}
                    <p className="font-sans text-[9px] text-white/20 mt-1">{log.timestamp ? format(new Date(log.timestamp), "HH:mm") : ""} · {log.logged_by}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}