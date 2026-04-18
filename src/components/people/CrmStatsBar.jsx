import { Users, TrendingUp, UserPlus, AlertTriangle, Bell } from "lucide-react";

const LEVEL_COLORS = {
  muy_activo: "bg-green-500",
  activo: "bg-blue-500",
  moderado: "bg-yellow-500",
  bajo: "bg-orange-500",
  dormido: "bg-red-500/60",
};
const LEVEL_LABELS = {
  muy_activo: "Muy Activo",
  activo: "Activo",
  moderado: "Moderado",
  bajo: "Bajo",
  dormido: "Dormido",
};

export default function CrmStatsBar({ summary }) {
  if (!summary) return null;
  const { total, avgScore, distribution, newMembers, inactiveMembers, pendingAlerts } = summary;
  const totalDist = Object.values(distribution).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="mb-6 space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Miembros", value: total, icon: Users, color: "text-ndfm-gold" },
          { label: "Score Promedio", value: `${avgScore}/100`, icon: TrendingUp, color: "text-blue-400" },
          { label: "Nuevos (30d)", value: newMembers, icon: UserPlus, color: "text-green-400" },
          { label: "Inactivos (90d)", value: inactiveMembers, icon: AlertTriangle, color: "text-orange-400" },
          { label: "Alertas Pendientes", value: pendingAlerts, icon: Bell, color: "text-red-400" },
        ].map(kpi => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Icon size={14} className={kpi.color} />
                <span className="font-sans text-[9px] font-bold text-white/30 uppercase tracking-wider">{kpi.label}</span>
              </div>
              <p className="font-sans text-[22px] font-black text-white">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Engagement Distribution Bar */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
        <p className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3">Distribución de Engagement</p>
        <div className="flex rounded-full overflow-hidden h-3 bg-white/5">
          {Object.entries(distribution).map(([level, count]) => {
            const pct = (count / totalDist) * 100;
            if (pct === 0) return null;
            return (
              <div key={level} className={`${LEVEL_COLORS[level]} transition-all`} style={{ width: `${pct}%` }} title={`${LEVEL_LABELS[level]}: ${count}`} />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
          {Object.entries(distribution).map(([level, count]) => (
            <div key={level} className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${LEVEL_COLORS[level]}`} />
              <span className="font-sans text-[10px] text-white/40">{LEVEL_LABELS[level]}: <span className="text-white/70 font-bold">{count}</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}