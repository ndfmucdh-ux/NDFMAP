import { motion } from "framer-motion";
import { Heart, Droplets, GraduationCap, Home } from "lucide-react";

const IMPACTS = [
  { icon: Droplets, value: "2,400+", label: "Meals Funded", color: "text-sky-400" },
  { icon: GraduationCap, value: "85", label: "Scholarships", color: "text-purple-400" },
  { icon: Home, value: "12", label: "Homes Built", color: "text-emerald-400" },
  { icon: Heart, value: "$142K", label: "Ministry Funded", color: "text-rose-400" },
];

export default function StoreImpactBar() {
  return (
    <section className="py-16 px-4 bg-gradient-to-r from-ndfm-gold/5 via-amber-500/8 to-ndfm-gold/5 border-y border-ndfm-gold/10">
      <div className="max-w-[900px] mx-auto text-center">
        <span className="font-sans text-[9px] font-black tracking-[5px] text-ndfm-gold/50 uppercase">YOUR PURCHASES MAKE AN IMPACT</span>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8">
          {IMPACTS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <s.icon size={24} className={`${s.color} mx-auto mb-2 opacity-70`} />
              <p className="font-serif font-black text-white text-[28px] leading-none">{s.value}</p>
              <p className="font-sans text-white/35 text-[10px] font-bold tracking-[1px] uppercase mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}