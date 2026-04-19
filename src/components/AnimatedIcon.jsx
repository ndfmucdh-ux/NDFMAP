import { motion } from "framer-motion";

/**
 * Reusable animated icon wrapper with gradient bg, subtle glow pulse.
 * 
 * Props:
 * - icon: Lucide icon component (required)
 * - size: icon pixel size (default 18)
 * - containerSize: wrapper size class (default "w-10 h-10")
 * - gradient: tailwind gradient classes (default gold brand)
 * - animate: enable pulse glow (default true)
 * - className: additional classes on outer wrapper
 * - iconClassName: override icon color class
 * - rounded: border-radius class (default "rounded-xl")
 */
const BRAND_GRADIENTS = {
  gold: "from-ndfm-gold/25 to-amber-600/10",
  amber: "from-amber-500/25 to-yellow-600/10",
  warm: "from-orange-500/20 to-amber-500/10",
  rose: "from-rose-500/20 to-pink-500/10",
  purple: "from-purple-500/20 to-violet-500/10",
  teal: "from-teal-500/20 to-emerald-500/10",
  sky: "from-sky-500/20 to-blue-500/10",
  indigo: "from-indigo-500/20 to-blue-600/10",
  emerald: "from-emerald-500/25 to-green-600/10",
  cyan: "from-cyan-500/20 to-teal-500/10",
  fuchsia: "from-fuchsia-500/20 to-pink-600/10",
  orange: "from-orange-500/25 to-red-500/10",
  lime: "from-lime-500/20 to-green-500/10",
  violet: "from-violet-500/25 to-purple-600/10",
  blue: "from-blue-500/25 to-indigo-500/10",
  red: "from-red-500/20 to-rose-500/10",
  pink: "from-pink-500/25 to-rose-400/10",
};

const ICON_COLORS = {
  gold: "text-ndfm-gold",
  amber: "text-amber-400",
  warm: "text-orange-400",
  rose: "text-rose-400",
  purple: "text-purple-400",
  teal: "text-teal-400",
  sky: "text-sky-400",
  indigo: "text-indigo-400",
  emerald: "text-emerald-400",
  cyan: "text-cyan-400",
  fuchsia: "text-fuchsia-400",
  orange: "text-orange-400",
  lime: "text-lime-400",
  violet: "text-violet-400",
  blue: "text-blue-400",
  red: "text-red-400",
  pink: "text-pink-400",
};

const GLOW_COLORS = {
  gold: "bg-ndfm-gold/10",
  amber: "bg-amber-400/10",
  warm: "bg-orange-400/10",
  rose: "bg-rose-400/10",
  purple: "bg-purple-400/10",
  teal: "bg-teal-400/10",
  sky: "bg-sky-400/10",
  indigo: "bg-indigo-400/10",
  emerald: "bg-emerald-400/10",
  cyan: "bg-cyan-400/10",
  fuchsia: "bg-fuchsia-400/10",
  orange: "bg-orange-400/10",
  lime: "bg-lime-400/10",
  violet: "bg-violet-400/10",
  blue: "bg-blue-400/10",
  red: "bg-red-400/10",
  pink: "bg-pink-400/10",
};

const BORDER_COLORS = {
  gold: "border-ndfm-gold/15",
  amber: "border-amber-400/15",
  warm: "border-orange-400/15",
  rose: "border-rose-400/15",
  purple: "border-purple-400/15",
  teal: "border-teal-400/15",
  sky: "border-sky-400/15",
  indigo: "border-indigo-400/15",
  emerald: "border-emerald-400/15",
  cyan: "border-cyan-400/15",
  fuchsia: "border-fuchsia-400/15",
  orange: "border-orange-400/15",
  lime: "border-lime-400/15",
  violet: "border-violet-400/15",
  blue: "border-blue-400/15",
  red: "border-red-400/15",
  pink: "border-pink-400/15",
};

export default function AnimatedIcon({
  icon: Icon,
  size = 18,
  containerSize = "w-10 h-10",
  gradient = "gold",
  animate = true,
  className = "",
  iconClassName = "text-ndfm-gold",
  rounded = "rounded-xl",
  border = true,
}) {
  const gradientClass = BRAND_GRADIENTS[gradient] || gradient;
  const resolvedIconColor = iconClassName !== "text-ndfm-gold" ? iconClassName : (ICON_COLORS[gradient] || "text-ndfm-gold");
  const glowClass = GLOW_COLORS[gradient] || "bg-ndfm-gold/10";
  const borderClass = BORDER_COLORS[gradient] || "border-ndfm-gold/15";

  return (
    <motion.div
      whileHover={animate ? { scale: 1.15 } : undefined}
      animate={animate ? { y: [0, -3, 0] } : undefined}
      transition={animate ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : undefined}
      className={`${containerSize} ${rounded} bg-gradient-to-br ${gradientClass} flex items-center justify-center shrink-0 relative ${border ? `border ${borderClass}` : ''} ${className}`}
    >
      {animate && (
        <motion.div
          className={`absolute inset-0 ${rounded} ${glowClass}`}
          animate={{ opacity: [0, 0.5, 0], scale: [0.85, 1.05, 0.85] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <motion.div
        animate={animate ? { scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] } : undefined}
        transition={animate ? { duration: 3, repeat: Infinity, ease: "easeInOut" } : undefined}
        className="relative z-10 flex items-center justify-center"
      >
        <Icon size={size} className={resolvedIconColor} strokeWidth={1.8} />
      </motion.div>
    </motion.div>
  );
}