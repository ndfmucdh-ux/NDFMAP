import { motion } from "framer-motion";
import { Crown, Gem, Star, Sparkles, Lock } from "lucide-react";

const MILESTONES = [
  { xp: 100, icon: "⭐", label: "Primer Centurión" },
  { xp: 500, icon: "🏅", label: "Medio Milenio" },
  { xp: 1000, icon: "👑", label: "El Ungido" },
  { xp: 2500, icon: "💎", label: "Diamante de Fe" },
  { xp: 5000, icon: "🔥", label: "Leyenda Celestial" },
];

export default function CelestialRewards({ user }) {
  const points = user?.points || user?.faith_points || 0;
  const crowns = Math.floor(points / 500);
  const gems = Math.floor(points / 100);
  const fruits = Math.min(9, Math.floor(points / 200));

  const rewards = [
    { icon: Crown, label: "Corona de Vida", value: crowns, color: "text-amber-400", bg: "from-amber-500/25 to-amber-600/10", glow: "shadow-[0_0_20px_rgba(245,158,11,0.25)]" },
    { icon: Gem, label: "Tesoro en los Cielos", value: gems, color: "text-sky-400", bg: "from-sky-500/25 to-cyan-500/10", glow: "shadow-[0_0_20px_rgba(56,189,248,0.2)]" },
    { icon: Star, label: "Fruto del Espíritu", value: fruits, color: "text-purple-400", bg: "from-purple-500/25 to-indigo-500/10", glow: "shadow-[0_0_20px_rgba(168,85,247,0.2)]" },
  ];

  return (
    <div className="bg-gradient-to-br from-[#1E1920] via-[#1A1714] to-[#171411] border border-ndfm-gold/20 rounded-[2rem] overflow-hidden shadow-[0_0_40px_rgba(209,171,92,0.12)]">
      {/* Header with animated sparkles */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-ndfm-gold/25 to-amber-600/15 flex items-center justify-center shadow-[0_0_15px_rgba(209,171,92,0.2)]"
          >
            <Sparkles size={16} className="text-ndfm-gold" />
          </motion.div>
          <h3 className="font-sans text-[11px] font-black text-ndfm-gold uppercase tracking-[3px]">Recompensas Celestiales</h3>
        </div>
      </div>

      {/* Glory Score — large animated counter */}
      <div className="px-5 pb-4">
        <div className="bg-gradient-to-r from-ndfm-gold/10 via-amber-500/5 to-ndfm-gold/10 border border-ndfm-gold/15 rounded-2xl p-4 text-center relative overflow-hidden">
          {/* Animated shimmer */}
          <motion.div
            animate={{ x: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
            className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-transparent via-ndfm-gold/10 to-transparent skew-x-12"
          />
          <motion.p
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="font-sans font-black text-ndfm-gold text-[40px] leading-none relative z-10"
          >
            {points.toLocaleString()}
          </motion.p>
          <p className="font-sans text-[9px] text-ndfm-gold/50 font-bold mt-1 uppercase tracking-widest relative z-10">Gloria Acumulada</p>
        </div>
      </div>

      {/* Reward Cards */}
      <div className="px-5 pb-4 grid grid-cols-3 gap-3">
        {rewards.map((r, i) => (
          <motion.div
            key={r.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            whileHover={{ scale: 1.08, y: -4 }}
            className={`text-center bg-gradient-to-br ${r.bg} border border-white/[0.08] rounded-2xl p-3.5 cursor-default ${r.glow} transition-shadow`}
          >
            <r.icon size={26} className={`mx-auto ${r.color}`} />
            <p className="font-sans font-black text-white text-[18px] mt-1.5">{r.value}</p>
            <p className="font-sans text-[7px] text-white/30 font-bold uppercase tracking-wider mt-0.5 leading-tight">{r.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Milestone Track */}
      <div className="px-5 pb-5">
        <p className="font-sans text-[9px] text-white/25 font-bold uppercase tracking-widest mb-3">Hitos de Gloria</p>
        <div className="flex items-center gap-1">
          {MILESTONES.map((m, i) => {
            const unlocked = points >= m.xp;
            return (
              <div key={m.xp} className="flex items-center flex-1">
                <motion.div
                  whileHover={unlocked ? { scale: 1.2, y: -2 } : {}}
                  className={`relative w-full aspect-square max-w-[48px] mx-auto rounded-xl flex items-center justify-center text-[16px] border transition-all ${
                    unlocked
                      ? "bg-gradient-to-br from-ndfm-gold/20 to-amber-500/10 border-ndfm-gold/30 shadow-[0_0_12px_rgba(209,171,92,0.2)]"
                      : "bg-white/[0.02] border-white/[0.06]"
                  }`}
                  title={`${m.label} (${m.xp} XP)`}
                >
                  {unlocked ? m.icon : <Lock size={10} className="text-white/15" />}
                </motion.div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-1 mt-1.5">
          {MILESTONES.map(m => (
            <p key={m.xp} className={`flex-1 text-center font-sans text-[7px] ${points >= m.xp ? "text-ndfm-gold/60" : "text-white/15"}`}>
              {m.xp}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}