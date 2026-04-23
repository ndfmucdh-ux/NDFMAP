import { motion } from "framer-motion";
import { Heart, Droplets, GraduationCap, Home } from "lucide-react";

const IMPACTS = [
  { icon: Droplets, value: "2,400+", label: "Comidas Financiadas", color: "text-sky-400", bg: "bg-sky-400/10" },
  { icon: GraduationCap, value: "85", label: "Becas Otorgadas", color: "text-purple-400", bg: "bg-purple-400/10" },
  { icon: Home, value: "12", label: "Hogares Construidos", color: "text-emerald-400", bg: "bg-emerald-400/10" },
  { icon: Heart, value: "$142K", label: "Ministerio Financiado", color: "text-rose-400", bg: "bg-rose-400/10" },
];

export default function StoreImpactBar() {
  return (
    <section className="py-16 px-4 bg-gradient-to-r from-ndfm-gold/5 via-amber-500/8 to-ndfm-gold/5 border-y border-ndfm-gold/10">
      <div className="max-w-[900px] mx-auto text-center">
        <span className="font-sans text-[9px] font-black tracking-[5px] text-ndfm-gold/50 uppercase">TUS COMPRAS HACEN UN IMPACTO</span>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8">
          {IMPACTS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.08, y: -4 }}
              className="text-center cursor-default"
            >
              <div className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center mx-auto mb-3`}>
                <s.icon size={22} className={`${s.color} opacity-80`} />
              </div>
              <p className="font-serif font-black text-white text-[28px] leading-none">{s.value}</p>
              <p className="font-sans text-white/35 text-[10px] font-bold tracking-[1px] uppercase mt-1.5">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}