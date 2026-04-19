import { motion } from "framer-motion";

export default function LiveStatusBadge({ status = "En Línea" }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="inline-flex items-center gap-2 bg-ndfm-surface/80 backdrop-blur-lg border border-ndfm-gold/25 px-4 py-2 rounded-full shadow-[0_0_20px_rgba(209,171,92,0.15)]"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
      </span>
      <span className="font-sans text-[11px] font-bold text-ndfm-gold tracking-wider uppercase">
        {status}
      </span>
    </motion.div>
  );
}