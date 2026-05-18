import { ChevronRight } from "lucide-react";

/*
 * NavModalCard — Compact list item with semantic background image.
 * Shows: thumbnail | tag + title + subtitle | chevron.
 * Staggered CSS entrance animation.
 */

export default function NavModalCard({ item, meta, isActive, index, visible, onNavigate }) {
  const sub = meta.sub || "";
  const tag = meta.tag || "";
  const img = meta.img || item.image || "";
  const delay = Math.min(index * 25, 250);

  return (
    <button
      onClick={() => onNavigate(item.href)}
      className="w-full text-left rounded-2xl flex items-center gap-3.5 active:scale-[0.98] cursor-pointer overflow-hidden"
      style={{
        WebkitTapHighlightColor: "transparent",
        minHeight: 64,
        padding: "10px 14px",
        background: isActive ? "rgba(209,171,92,0.12)" : "rgba(255,255,255,0.06)",
        border: isActive ? "1px solid rgba(209,171,92,0.3)" : "1px solid rgba(255,255,255,0.08)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(10px)",
        transition: `opacity 0.25s ease ${delay}ms, transform 0.3s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms`,
      }}
    >
      {/* Thumbnail */}
      {img && (
        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 ring-1 ring-white/8">
          <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" style={{ filter: "brightness(0.85) saturate(1.15)" }} />
        </div>
      )}

      {/* Text */}
      <div className="flex-1 min-w-0">
        {tag && (
          <span
            className="inline-block font-sans text-[8px] font-bold tracking-widest uppercase px-1.5 py-px rounded mb-0.5"
            style={{ background: "rgba(209,171,92,0.12)", color: "#D1AB5C", border: "0.5px solid rgba(209,171,92,0.15)" }}
          >
            {tag}
          </span>
        )}
        <p className={`font-sans font-semibold text-[14px] leading-tight truncate ${isActive ? "text-ndfm-gold" : "text-white/90"}`}>
          {item.label}
        </p>
        {sub && (
          <p className="font-sans text-[11px] text-white/45 mt-px truncate">{sub}</p>
        )}
      </div>

      {/* Chevron */}
      <ChevronRight size={14} className={isActive ? "text-ndfm-gold/60" : "text-white/25"} />
    </button>
  );
}