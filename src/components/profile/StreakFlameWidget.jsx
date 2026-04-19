import { motion } from "framer-motion";
import { Flame } from "lucide-react";

const FLAME_TIERS = [
  { min: 0, label: "Sin racha", scale: 0.7, color: "from-gray-500/20 to-gray-600/10", text: "text-white/30" },
  { min: 1, label: "Encendido", scale: 0.85, color: "from-orange-500/30 to-red-500/15", text: "text-orange-400" },
  { min: 3, label: "En fuego", scale: 1.0, color: "from-orange-500/40 to-amber-500/20", text: "text-orange-300" },
  { min: 7, label: "Imparable", scale: 1.15, color: "from-amber-400/40 to-orange-500/25", text: "text-amber-300" },
  { min: 14, label: "Inferno", scale: 1.3, color: "from-amber-300/50 to-red-500/30", text: "text-amber-200" },
  { min: 30, label: "Leyenda", scale: 1.4, color: "from-ndfm-gold/50 to-amber-400/30", text: "text-ndfm-gold" },
];

export default function StreakFlameWidget({ streak = 0 }) {
  const tier = [...FLAME_TIERS].reverse().find(t => streak >= t.min) || FLAME_TIERS[0];

  if (streak === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative"
    >
      <div className={`bg-gradient-to-br ${tier.color} border border-white/[0.08] rounded-2xl p-4 text-center overflow-hidden relative`}>
        {/* Background glow */}
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-radial from-orange-500/20 to-transparent rounded-2xl"
        />
        
        <div className="relative z-10">
          <motion.div
            animate={{
              y: [0, -3, 0],
              scale: [tier.scale, tier.scale * 1.08, tier.scale],
            }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="mb-1"
          >
            <Flame size={36} className={`mx-auto ${tier.text} drop-shadow-[0_0_12px_rgba(251,146,60,0.5)]`} />
          </motion.div>
          
          <motion.p
            key={streak}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-sans font-black text-white text-[28px] leading-none"
          >
            {streak}
          </motion.p>
          <p className="font-sans text-[8px] text-white/40 uppercase tracking-widest mt-1">Días de racha</p>
          <p className={`font-sans text-[10px] font-bold ${tier.text} mt-1`}>{tier.label}</p>
        </div>
      </div>
    </motion.div>
  );
}