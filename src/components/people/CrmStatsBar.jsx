const LEVELS = [
  { k: "muy_activo", l: "Muy activo", c: "bg-calm-sage" },
  { k: "activo", l: "Activo", c: "bg-calm-sage/70" },
  { k: "moderado", l: "Moderado", c: "bg-calm-accent/70" },
  { k: "bajo", l: "Bajo", c: "bg-calm-accent/40" },
  { k: "dormido", l: "Dormido", c: "bg-calm-line" },
];

export default function CrmStatsBar({ summary }) {
  if (!summary) return null;
  const { total, avgScore, distribution = {}, newMembers, inactiveMembers, pendingAlerts } = summary;
  const totalDist = Object.values(distribution).reduce((a, b) => a + b, 0) || 1;
  const kpis = [
    { label: "Miembros", value: total },
    { label: "Score promedio", value: `${avgScore}` },
    { label: "Nuevos · 30 días", value: newMembers },
    { label: "Inactivos · 90 días", value: inactiveMembers },
    { label: "Alertas pendientes", value: pendingAlerts },
  ];
  return (
    <div className="mb-6 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="rounded-2xl border border-calm-line bg-calm-paper p-4">
            <p className="font-display text-3xl text-calm-ink">{k.value ?? 0}</p>
            <p className="font-body text-xs text-calm-muted mt-1">{k.label}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-calm-line bg-calm-paper p-4">
        <p className="font-body text-xs uppercase tracking-widest text-calm-sage mb-3">Engagement</p>
        <div className="flex h-2 rounded-full overflow-hidden bg-calm-sand">
          {LEVELS.map(lv => { const pct = ((distribution[lv.k] || 0) / totalDist) * 100; return pct ? <div key={lv.k} className={lv.c} style={{ width: `${pct}%` }} title={`${lv.l}: ${distribution[lv.k]}`} /> : null; })}
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-2 mt-3">
          {LEVELS.map(lv => (
            <li key={lv.k} className="flex items-center gap-2 font-body text-xs text-calm-muted"><span className={`w-2 h-2 rounded-full ${lv.c}`} />{lv.l} <span className="ml-auto text-calm-ink tabular-nums">{distribution[lv.k] || 0}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}