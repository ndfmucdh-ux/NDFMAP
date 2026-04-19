import { motion } from "framer-motion";
import { Shield } from "lucide-react";

export default function FaithRankBadge({ points = 0 }) {
  const rank = Math.floor((points || 0) / 100) + 1;
  
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
      className="relative"
    >
      <div className="w-[72px] h-[72px] rounded-2xl bg-gradient-to-br from-amber-500 via-ndfm-gold to-amber-600 flex flex-col items-center justify-center shadow-[0_4px_20px_rgba(209,171,92,0.4)] border border-ndfm-gold-light/30">
        <Shield size={16} className="text-ndfm-dark mb-0.5" />
        <span className="font-sans font-black text-ndfm-dark text-[18px] leading-none">{rank}</span>
      </div>
      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-ndfm-dark border border-ndfm-gold/40 text-ndfm-gold font-sans text-[7px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full whitespace-nowrap">
        Faith Rank
      </span>
    </motion.div>
  );
}