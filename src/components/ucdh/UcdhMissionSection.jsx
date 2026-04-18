import { motion } from "framer-motion";
import { Heart, Target, Flame } from "lucide-react";

const ITEMS = [
  {
    icon: Target,
    title: "Misión",
    text: "Formar líderes apasionados por el Espíritu Santo, arraigados en el Diseño de Paternidad de Las Sagradas Escrituras, que vivan una vida de experiencias y manifestaciones sobrenaturales mientras plantan Casas de Vida alrededor del mundo.",
  },
  {
    icon: Heart,
    title: "Visión",
    text: "Establecer una Red Apostólica Internacional donde cada creyente camine en identidad, autoridad y propósito como hijo del Padre, transformando familias, comunidades y naciones bajo el gobierno del Reino.",
  },
  {
    icon: Flame,
    title: "Valores",
    text: "Paternidad espiritual, discipulado intencional, vida sobrenatural, integridad de carácter, comunidad auténtica y una pasión inigualable por la presencia del Espíritu Santo en cada área de la vida.",
  },
];

export default function UcdhMissionSection() {
  return (
    <section className="py-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">QUIÉNES SOMOS</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Una Casa de Hijos</h2>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="bg-ndfm-surface border border-white/8 hover:border-ndfm-gold/30 rounded-2xl p-7 transition-all duration-300 hover:shadow-[0_12px_40px_rgba(209,171,92,0.1)] group"
              >
                <div className="w-12 h-12 rounded-xl bg-ndfm-gold/10 flex items-center justify-center mb-5 group-hover:bg-ndfm-gold/20 transition-colors">
                  <Icon size={22} className="text-ndfm-gold" strokeWidth={1.8} />
                </div>
                <h3 className="font-serif font-bold text-white text-[20px] mb-3 group-hover:text-ndfm-gold transition-colors">{item.title}</h3>
                <p className="font-sans text-white/50 text-[13px] leading-[1.85]">{item.text}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}