import { BookOpen } from "lucide-react";
import { motion } from "framer-motion";

export default function BibleFloatingCTA({ onClick }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 1.5, type: "spring", stiffness: 200 }}
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+80px)] right-20 z-40 lg:hidden flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark px-5 py-3.5 rounded-full shadow-gold font-sans font-bold text-[13px] hover:shadow-gold-lg active:scale-95 transition-all"
    >
      <BookOpen size={16} /> Leer Ahora
    </motion.button>
  );
}