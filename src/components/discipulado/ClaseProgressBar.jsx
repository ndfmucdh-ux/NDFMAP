/** Compact progress card, shown at the bottom of the class list. */
export default function ClaseProgressBar({ total, completed }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <div className="gold-glow mt-6 rounded-2xl border border-[#D9B972]/30 bg-[#0d0c0b] p-3">
      <div className="flex items-center justify-between font-body text-xs">
        <span className="font-semibold text-[#FAF5EB]">Tu progreso</span>
        <span className="font-semibold text-[#D9B972]">{completed}/{total} · {pct}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#D9B972]" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}