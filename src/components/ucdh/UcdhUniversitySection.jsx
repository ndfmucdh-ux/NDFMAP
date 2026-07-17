import { motion } from "framer-motion";
import { GraduationCap, BookOpen, Users, Award } from "lucide-react";

const PROGRAMS = [
  { icon: BookOpen, title: "Liderazgo Apostólico", mentor: "Ap. Danny Soria" },
  { icon: Users, title: "Identidad y Carácter", mentor: "Ap. Damaris Soria" },
  { icon: Award, title: "Diseño de Paternidad", mentor: "Formación Integral" },
  { icon: GraduationCap, title: "Escuela del Espíritu", mentor: "Vida Sobrenatural" },
];

export default function UcdhUniversitySection() {
  return (
    <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">FORMACIÓN APOSTÓLICA</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Universidad: Dimensiones</h2>
          <p className="font-sans text-white/40 text-[14px] mt-3 max-w-[600px] mx-auto leading-relaxed">
            Campus Michigan — Preparando líderes con pasión por el Espíritu Santo, el Diseño de Paternidad y una vida de experiencias sobrenaturales.
          </p>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-5 rounded-full" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROGRAMS.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-ndfm-surface border border-white/8 hover:border-ndfm-gold/40 rounded-2xl p-6 text-center group transition-all duration-300 hover:shadow-[0_8px_30px_rgba(209,171,92,0.12)]"
              >
                <div className="w-14 h-14 rounded-2xl bg-ndfm-gold/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-ndfm-gold/20 transition-colors">
                  <Icon size={26} className="text-ndfm-gold" strokeWidth={1.5} />
                </div>
                <h4 className="font-serif font-bold text-white text-[15px] mb-2 group-hover:text-ndfm-gold transition-colors">{p.title}</h4>
                <p className="font-sans text-ndfm-gold/65 text-[11px] font-semibold tracking-wide uppercase">{p.mentor}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}