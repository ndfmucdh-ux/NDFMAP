import { motion } from "framer-motion";

export default function LuminaStatCard({ icon: Icon, label, value, sub, color, delay = 0, onClick }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className={`text-left bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/25 transition-[border-color] group ${onClick ? "cursor-pointer" : "cursor-default"}`}
    >
      <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon size={17} />
      </div>
      <p className="font-serif font-black text-white text-[22px] leading-none mb-0.5 group-hover:text-ndfm-gold transition-colors">{value}</p>
      <p className="font-sans text-white/40 text-[10px] font-bold tracking-wider uppercase">{label}</p>
      {sub && <p className="font-sans text-white/25 text-[9px] mt-1">{sub}</p>}
    </motion.button>
  );
}