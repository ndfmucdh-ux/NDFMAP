/**
 * Horizontal flowing ribbon bands inspired by UCDH University ticker —
 * two bands scrolling in opposite directions with NDFM gold palette.
 * Sits as an overlay inside the Hero.
 */

const ROW1 = ["Divine Designs", "Holy DNA", "Awaken Collective", "NDFM", "Nación de Fe", "Casa Apostólica"];
const ROW2 = ["Avivamiento", "Discipulado", "Adoración", "Servicio", "Identidad en Cristo", "Casas de Vida"];

export default function SacredRibbons() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[2]" aria-hidden="true">
      {/* Row 1 — scrolls left */}
      <div className="absolute top-[30%] left-0 right-0 rotate-[-3deg] bg-gradient-to-r from-ndfm-gold/20 via-ndfm-gold/30 to-ndfm-gold/20 py-3 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: "tickerScroll 28s linear infinite" }}>
          {[...ROW1, ...ROW1, ...ROW1].map((t, i) => (
            <span key={i} className="sacred-brand-text text-[13px] md:text-[16px] mx-6">
              {t} <span className="opacity-30 mx-3">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Row 2 — scrolls right */}
      <div className="absolute top-[46%] left-0 right-0 rotate-[2deg] bg-gradient-to-r from-amber-600/15 via-amber-500/25 to-amber-600/15 py-3 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: "tickerScrollReverse 34s linear infinite" }}>
          {[...ROW2, ...ROW2, ...ROW2].map((t, i) => (
            <span key={i} className="sacred-brand-text text-[12px] md:text-[15px] mx-6">
              {t} <span className="opacity-30 mx-3">/</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}