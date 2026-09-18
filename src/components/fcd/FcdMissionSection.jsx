import { motion } from "framer-motion";
import { Crown, Heart, Globe, BookOpen } from "lucide-react";

const PILLARS = [
  { icon: Crown, label: "Diseño", desc: "Restaurar el diseño original del Padre en cada creyente — levantar hijos con identidad que manifiesten el Reino del Padre en la tierra." },
  { icon: Heart, label: "Paternidad", desc: "Erradicar la orfandad espiritual formando hijos maduros que vivan bajo cobertura apostólica y relación padre-hijo." },
  { icon: Globe, label: "Reino", desc: "Establecer la cultura, gobierno y manifestación del poder del Padre a través de 138 iglesias en 15 países." },
  { icon: BookOpen, label: "Gobierno", desc: "Palabra revelada que establece estructura apostólica, orden profético y autoridad delegada en cada esfera." },
];

export default function FcdMissionSection() {
  return (
    <section className="py-20 px-4 md:px-6 bg-ndfm-dark relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.05),transparent_60%)]" />
      <div className="max-w-[1100px] mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-purple-400 uppercase mb-3">MISIÓN Y VISIÓN</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight mb-4">
            El Diseño de <span className="text-purple-400">Hijos del Padre</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent mx-auto rounded-full mb-6" />
          <p className="font-serif text-white/50 text-[15px] md:text-[17px] max-w-[650px] mx-auto leading-relaxed">
            Una red apostólica global dedicada a establecer el diseño original del Padre en cada familia, iglesia y nación, restaurando la cultura del Reino en la tierra.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-gradient-to-br from-purple-500/8 to-indigo-500/5 border border-purple-500/15 rounded-2xl p-6 hover:border-purple-400/30 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-500/15 flex items-center justify-center mb-4 group-hover:bg-purple-500/25 transition-colors">
                <p.icon size={20} className="text-purple-400" />
              </div>
              <h3 className="font-serif font-bold text-white text-[16px] mb-2">{p.label}</h3>
              <p className="font-sans text-white/50 text-[13px] leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}