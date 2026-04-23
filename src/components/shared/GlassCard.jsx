/**
 * Reusable glassmorphism card with gold accent hover state.
 * Use across redesigned pages for consistent premium feel.
 */
export default function GlassCard({ children, className = "", hover = true, glow = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white/[0.03] backdrop-blur-sm 
        border border-white/[0.06] 
        rounded-2xl 
        ${hover ? "hover:border-ndfm-gold/25 hover:bg-white/[0.05] hover:shadow-[0_8px_40px_rgba(209,171,92,0.08)]" : ""}
        ${glow ? "shadow-[0_0_60px_rgba(209,171,92,0.06)]" : ""}
        ${onClick ? "cursor-pointer" : ""}
        transition-all duration-500 
        relative overflow-hidden
        ${className}
      `}
    >
      {children}
    </div>
  );
}