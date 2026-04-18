import { motion } from "framer-motion";

const STATS = [
  { value: "138+", label: "Iglesias" },
  { value: "15", label: "Países" },
  { value: "14", label: "Estados USA" },
  { value: "1", label: "Universidad" },
];

export default function UcdhStatsBar() {
  return (
    <section className="relative py-10 bg-ndfm-deeper border-y border-ndfm-gold/10">
      <div className="max-w-[1000px] mx-auto px-6 flex flex-wrap justify-center gap-8 md:gap-16">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="text-center"
          >
            <p className="font-serif font-black text-ndfm-gold text-[32px] md:text-[42px] leading-none">{s.value}</p>
            <p className="font-sans text-white/35 text-[10px] font-bold tracking-[2px] uppercase mt-1.5">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}