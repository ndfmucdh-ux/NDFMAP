/**
 * Reusable card on the theme surface (follows light/dark through the calm tokens).
 */
export default function GlassCard({ children, className = "", hover = true, glow = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-calm-paper text-calm-ink
        gold-glow border border-[#D9B972]/30
        rounded-2xl
        ${hover ? "hover:border-[#D9B972]/70" : ""}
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