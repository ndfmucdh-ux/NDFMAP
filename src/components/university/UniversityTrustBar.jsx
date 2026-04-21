export default function UniversityTrustBar() {
  const ITEMS = [
    "Casas de Vida", "Servicio", "Familia", "Adoración", "Identidad en Cristo",
    "Llamado y Propósito", "Casas de Vida", "Servicio", "Familia", "Adoración",
    "Identidad en Cristo", "Llamado y Propósito",
  ];

  return (
    <div className="relative overflow-hidden bg-[#0D0B1A] border-y border-purple-500/10 py-3">
      {/* Scrolling ticker */}
      <div className="flex gap-8 whitespace-nowrap" style={{ animation: "tickerScroll 30s linear infinite" }}>
        {[...ITEMS, ...ITEMS].map((item, i) => (
          <span key={i} className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[2px] text-purple-400/70 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}