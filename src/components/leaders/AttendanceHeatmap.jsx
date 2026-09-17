import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/context/LanguageContext";

const MINISTRIES = [
  { id: "kids", label: "Nación Kids", keys: ["kids", "superkids", "infantil"] },
  { id: "gdf", label: "Generación de Fe", keys: ["generación de fe", "generacion de fe"] },
  { id: "nextgen", label: "Next Gen", keys: ["next gen", "youthverse", "jóvenes", "jovenes"] },
  { id: "nextlevel", label: "Next Level", keys: ["next level"] },
  { id: "kmen", label: "K-Men", keys: ["k-men", "hombres", "hijos del rey"] },
  { id: "kwomen", label: "K-Women", keys: ["k-women", "mujeres", "hijas del rey"] },
  { id: "matrimonios", label: "Matrimonios", keys: ["matrimonio"] },
  { id: "casas", label: "Casas de Vida", keys: ["casa"] },
  { id: "adoracion", label: "Adoración", keys: ["adoración", "adoracion", "worship"] },
  { id: "discipulado", label: "Discipulado", keys: ["discipulado", "clase"] },
];

export default function AttendanceHeatmap() {
  const { lang } = useLanguage();
  const en = lang === 'en';
  const [data, setData] = useState(null);

  useEffect(() => {
    base44.entities.Asistencia.list("-date", 500).catch(() => []).then(attendance => {
      const since = Date.now() - 30 * 86400000;
      const recent = attendance.filter(a => a.status === "presente" && new Date(a.date).getTime() >= since);
      const counts = MINISTRIES.map(m => ({ ...m, count: recent.filter(a => { const n = (a.event_name || "").toLowerCase(); return m.keys.some(k => n.includes(k)); }).length }));
      const max = Math.max(...counts.map(c => c.count), 1);
      setData(counts.map(c => ({ ...c, pct: Math.round((c.count / max) * 100) })));
    });
  }, []);

  if (!data) return <p role="status" className="font-body text-sm text-calm-muted py-6 text-center">{en ? "Loading attendance…" : "Cargando asistencia…"}</p>;
  const total = data.reduce((s, m) => s + m.count, 0);

  return (
    <div className="rounded-2xl border border-calm-line bg-calm-paper p-5">
      <h3 className="font-display text-2xl text-calm-ink">{en ? "Attendance · last 30 days" : "Asistencia · últimos 30 días"}</h3>
      {total === 0 ? (
        <p className="font-body text-sm text-calm-muted mt-3">{en ? "No attendance has been recorded in the last 30 days." : "Aún no hay asistencia registrada en los últimos 30 días."}</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {data.map(m => (
            <li key={m.id} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3">
              <span className="font-body text-sm text-calm-ink truncate">{m.label}</span>
              <div className="h-2 rounded-full bg-calm-sand overflow-hidden"><div className="h-full rounded-full bg-calm-sage" style={{ width: `${m.pct}%` }} /></div>
              <span className="font-body text-xs text-calm-muted tabular-nums w-8 text-right">{m.count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}