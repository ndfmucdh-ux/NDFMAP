import { motion } from "framer-motion";

const STATS = [
  { value: "138", label: "Iglesias" },
  { value: "15", label: "Países" },
  { value: "14", label: "Estados USA" },
  { value: "25+", label: "Años de Ministerio" },
];

export default function FcdStatsBar() {
  return (
    <section className="py-12 px-4 bg-gradient-to-r from-purple-900/20 via-indigo-900/20 to-purple-900/20 border-y border-purple-500/10">
      <div className="max-w-[900px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <p className="font-serif font-black text-purple-300 text-[32px] md:text-[40px] leading-none">{s.value}</p>
            <p className="font-sans text-white/40 text-[11px] font-bold tracking-[2px] uppercase mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}