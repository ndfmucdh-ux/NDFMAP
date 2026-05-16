import { Users, ChevronRight } from "lucide-react";

/*
 * NavModalCard — compact rich list row matching iOS reference.
 * Tag pill + title + subtitle + member count. No big image tiles.
 * Staggered CSS entrance for 60fps.
 */

export default function NavModalCard({ item, meta, isActive, index, visible, onNavigate }) {
  const sub = meta.sub || "";
  const tag = meta.tag || "";
  const members = meta.members || 0;
  const delay = Math.min(index * 30, 300);

  return (
    <button
      onClick={() => onNavigate(item.href)}
      className="w-full text-left rounded-2xl px-4 py-3.5 flex items-center gap-3 active:scale-[0.98] cursor-pointer"
      style={{
        WebkitTapHighlightColor: "transparent",
        minHeight: 64,
        background: isActive ? "rgba(209,171,92,0.07)" : "rgba(255,255,255,0.025)",
        border: isActive ? "1px solid rgba(209,171,92,0.25)" : "1px solid rgba(255,255,255,0.05)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: `opacity 0.3s ease ${delay}ms, transform 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms`,
      }}
    >
      {/* Left: tag pill stacked over title */}
      <div className="flex-1 min-w-0">
        {/* Tag */}
        {tag && (
          <span
            className="inline-block font-sans text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-md mb-1.5"
            style={{
              background: "rgba(209,171,92,0.12)",
              color: "#D1AB5C",
              border: "0.5px solid rgba(209,171,92,0.18)",
            }}
          >
            {tag}
          </span>
        )}

        {/* Title */}
        <p className={`font-serif font-bold text-[15px] leading-snug truncate ${isActive ? "text-ndfm-gold" : "text-white/90"}`}>
          {item.label}
        </p>

        {/* Subtitle */}
        {sub && (
          <p className="font-sans text-[12px] text-white/35 mt-0.5 truncate leading-relaxed">
            {sub}
          </p>
        )}
      </div>

      {/* Right side: member count + chevron */}
      <div className="flex items-center gap-2 shrink-0">
        {members > 0 && (
          <div className="flex items-center gap-1">
            <Users size={11} className="text-ndfm-gold/40" />
            <span className="font-sans text-[11px] text-ndfm-gold/50 font-semibold">{members}</span>
          </div>
        )}
        <ChevronRight size={14} className={isActive ? "text-ndfm-gold/50" : "text-white/15"} />
      </div>
    </button>
  );
}