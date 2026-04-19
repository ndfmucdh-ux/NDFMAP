import { useMemo } from "react";
import { motion } from "framer-motion";
import { Crown, Shield } from "lucide-react";

const FAITH_TIERS = [
  { name: "Semilla", min: 0 },
  { name: "Siervo", min: 100 },
  { name: "Discípulo", min: 300 },
  { name: "Guerrero", min: 600 },
  { name: "Líder", min: 1000 },
  { name: "Mentor", min: 1500 },
  { name: "Pastor", min: 2500 },
  { name: "Apóstol", min: 4000 },
];

export default function XpLevelBar({ points = 0 }) {
  const { tier, level, progress, xpInLevel, xpForNext } = useMemo(() => {
    const pts = points || 0;
    const lvl = Math.floor(pts / 100) + 1;
    const currentTier = [...FAITH_TIERS].reverse().find(t => pts >= t.min) || FAITH_TIERS[0];
    const nextTier = FAITH_TIERS.find(t => t.min > pts);
    const levelXp = pts % 100;
    return {
      tier: currentTier.name,
      level: lvl,
      progress: nextTier ? ((pts - currentTier.min) / (nextTier.min - currentTier.min)) * 100 : 100,
      xpInLevel: levelXp,
      xpForNext: 100,
    };
  }, [points]);

  return (
    <div className="bg-gradient-to-r from-ndfm-gold/10 via-amber-500/5 to-ndfm-gold/10 border border-ndfm-gold/25 rounded-2xl p-4 shadow-[0_0_30px_rgba(209,171,92,0.15)] relative overflow-hidden">
      {/* Animated shimmer */}
      <motion.div
        animate={{ x: ["-100%", "200%"] }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-transparent via-ndfm-gold/8 to-transparent skew-x-12 pointer-events-none"
      />
      <div className="flex items-center justify-between mb-2 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ndfm-gold to-amber-600 flex items-center justify-center shadow-gold">
            <Crown size={14} className="text-ndfm-dark" />
          </div>
          <div>
            <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider">Nivel de Fe</span>
            <div className="flex items-center gap-2">
              <span className="font-sans font-black text-white text-[18px] leading-none">{level}</span>
              <span className="font-sans text-[10px] font-bold text-white/40">• {tier}</span>
            </div>
          </div>
        </div>
        <span className="font-sans text-[11px] font-bold text-white/50">{xpInLevel} / {xpForNext} XP</span>
      </div>
      <div className="h-3.5 bg-ndfm-dark/50 rounded-full overflow-hidden border border-white/5 relative z-10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
          className="h-full bg-gradient-to-r from-ndfm-gold via-amber-400 via-orange-400 to-ndfm-gold-light rounded-full shadow-[0_0_12px_rgba(209,171,92,0.5)]"
        />
      </div>
    </div>
  );
}