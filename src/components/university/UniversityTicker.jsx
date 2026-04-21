export default function UniversityTicker() {
  const row1 = ["Escuela del Reino", "Escuela de Ministerios", "Panorama Bíblico", "Lo Primero", "El Líder", "Kingdom School"];
  const row2 = ["Casas de Vida", "Servicio", "Familia", "Adoración", "Llamado y Propósito", "Identidad en Cristo"];

  return (
    <section className="overflow-hidden bg-[#101435] py-2">
      <div className="rotate-[2deg] -translate-y-1 bg-[#764DF0] py-4 mb-[-12px] overflow-hidden">
        <div className="flex whitespace-nowrap animate-[tickerScroll_20s_linear_infinite]">
          {[...row1, ...row1].map((t, i) => (
            <span key={i} className="font-sans font-bold text-white text-[15px] mx-5">
              {t} <span className="opacity-50 mx-3">/</span>
            </span>
          ))}
        </div>
      </div>
      <div className="-rotate-[1deg] translate-y-1 bg-[#442490] py-4 overflow-hidden">
        <div className="flex whitespace-nowrap animate-[tickerScrollReverse_25s_linear_infinite]">
          {[...row2, ...row2, ...row2].map((t, i) => (
            <span key={i} className="font-sans font-bold text-white text-[15px] mx-5">
              {t} <span className="opacity-50 mx-3">/</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}