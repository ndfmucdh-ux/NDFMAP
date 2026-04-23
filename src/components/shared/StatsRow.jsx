import { motion } from "framer-motion";

/**
 * Animated stats bar — pass array of { icon, value, label, color }.
 * color is a tailwind gradient string like "from-amber-500 to-orange-600"
 */
export default function StatsRow({ stats }) {
  return (
    <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${Math.min(stats.length, 4)}, minmax(0, 1fr))` }}>
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 200 }}
            whileHover={{ y: -4, scale: 1.03 }}
            className="bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5 text-center relative overflow-hidden group"
          >
            <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${s.color} opacity-60 group-hover:opacity-100 transition-opacity`} />
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <Icon size={22} className="text-ndfm-gold mx-auto mb-2 relative z-10" />
            <p className="font-serif font-black text-white text-[26px] leading-none relative z-10">{s.value}</p>
            <p className="font-sans text-[9px] text-white/40 uppercase tracking-[2px] mt-1.5 relative z-10">{s.label}</p>
          </motion.div>
        );
      })}
    </div>
  );
}