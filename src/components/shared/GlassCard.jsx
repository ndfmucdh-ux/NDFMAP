/**
 * Reusable card on the theme surface (follows light/dark through the calm tokens).
 */
export default function GlassCard({ children, className = "", hover = true, glow = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-calm-paper text-calm-ink
        border border-calm-line
        rounded-2xl
        ${hover ? "hover:border-calm-sage hover:shadow-lg" : ""}
        ${glow ? "shadow-md" : ""}
        ${onClick ? "cursor-pointer" : ""}
        transition-[border-color,box-shadow] duration-300
        relative overflow-hidden
        ${className}
      `}
    >
      {children}
    </div>
  );
}