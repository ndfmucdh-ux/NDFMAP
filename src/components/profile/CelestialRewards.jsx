import { motion } from "framer-motion";
import { Crown, Gem, Star, Sparkles } from "lucide-react";

export default function CelestialRewards({ user }) {
  const points = user?.points || user?.faith_points || 0;
  const crowns = Math.floor(points / 500);
  const gems = Math.floor(points / 100);
  const fruits = Math.min(9, Math.floor(points / 200));

  const rewards = [
    { icon: Crown, label: "Corona de Vida", value: crowns, color: "text-amber-400", glow: "from-amber-500/20 to-amber-600/10" },
    { icon: Gem, label: "Tesoro en los Cielos", value: gems, color: "text-sky-400", glow: "from-sky-500/20 to-cyan-500/10" },
    { icon: Star, label: "Fruto del Espíritu", value: fruits, color: "text-purple-400", glow: "from-purple-500/20 to-indigo-500/10" },
  ];

  return (
    <div className="bg-[#1E1B17] border border-ndfm-gold/15 rounded-[1.5rem] p-5 lg:p-6 shadow-[0_0_30px_rgba(209,171,92,0.1)]">
      <h3 className="font-sans text-[11px] font-black text-ndfm-gold uppercase tracking-[3px] mb-5 flex items-center gap-2">
        <Sparkles size={16} /> Recompensas Celestiales
      </h3>
      <div className="flex items-center justify-between mb-5">
        <div className="text-center">
          <motion.p
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="font-sans font-black text-ndfm-gold text-[36px] leading-none"
          >
            {points.toLocaleString()}
          </motion.p>
          <p className="font-sans text-[10px] text-ndfm-gold/60 font-bold mt-1">Gloria Acumulada</p>
        </div>
        <div className="flex gap-6">
          {rewards.map((r, i) => (
            <motion.div
              key={r.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              whileHover={{ scale: 1.1, y: -4 }}
              className={`text-center bg-gradient-to-br ${r.glow} border border-white/[0.06] rounded-2xl p-3 cursor-default`}
            >
              <r.icon size={28} className={r.color} />
              <p className="font-sans font-black text-white text-[16px] mt-1">{r.value}</p>
              <p className="font-sans text-[7px] text-white/35 font-bold uppercase tracking-wider mt-0.5">{r.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}