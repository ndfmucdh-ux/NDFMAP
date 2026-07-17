import { motion } from "framer-motion";
import { Crown, Users, BookOpen, Zap, Home, Shield } from "lucide-react";

const PILLARS = [
  { icon: Crown, label: "El Diseño del Padre", desc: "Vivir conforme al diseño original que el Padre trazó para cada hijo." },
  { icon: Users, label: "Paternidad Espiritual", desc: "Mentores y padres espirituales que forman la próxima generación." },
  { icon: BookOpen, label: "Las Sagradas Escrituras", desc: "Fundamento inalterable para cada enseñanza y decisión." },
  { icon: Zap, label: "Vida Sobrenatural", desc: "Experiencias y manifestaciones del poder del Espíritu Santo." },
  { icon: Home, label: "Casas de Vida", desc: "Comunidades íntimas donde se vive el discipulado auténtico." },
  { icon: Shield, label: "Identidad & Autoridad", desc: "Caminar como hijos del Padre con identidad clara y propósito eterno." },
];

export default function UcdhPillarsSection() {
  return (
    <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">FUNDAMENTOS</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Pilares de la Red UCDH</h2>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {PILLARS.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="bg-white/[0.03] border border-white/6 hover:border-ndfm-gold/40 rounded-2xl p-5 md:p-6 text-center group transition-all duration-300 hover:bg-ndfm-gold/[0.04]"
              >
                <div className="w-11 h-11 rounded-full bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-ndfm-gold/20 transition-colors">
                  <Icon size={20} className="text-ndfm-gold" strokeWidth={1.8} />
                </div>
                <h4 className="font-serif font-bold text-white text-[14px] md:text-[16px] mb-2 group-hover:text-ndfm-gold transition-colors">{p.label}</h4>
                <p className="font-sans text-white/40 text-[11px] md:text-[12px] leading-relaxed">{p.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}