import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Church, BookOpen, Users } from "lucide-react";

export default function UcdhContactSection() {
  const navigate = useNavigate();

  const actions = [
    { label: "Planea Tu Visita", href: "/visita", icon: Church },
    { label: "Planes de Lectura", href: "/planes-lectura", icon: BookOpen },
    { label: "Conoce al Equipo", href: "/equipo-ministerial", icon: Users },
  ];

  return (
    <section className="relative py-24 px-4 md:px-6 bg-ndfm-deeper overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(209,171,92,0.06),transparent_70%)]" />
      <div className="relative z-10 max-w-[800px] mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-4">CONECTA CON NOSOTROS</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[42px] leading-tight mb-4">
            Ven a Ser Parte de <span className="text-ndfm-gold">Esta Casa</span>
          </h2>
          <p className="font-sans text-white/45 text-[14px] leading-relaxed max-w-[550px] mx-auto mb-10">
            Awaken apostolic Network es más que una red — es una familia. Te invitamos a conocer el Diseño del Padre y a caminar en identidad, autoridad y propósito.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {actions.map(a => {
            const Icon = a.icon;
            return (
              <button
                key={a.label}
                onClick={() => { navigate(a.href); window.scrollTo(0, 0); }}
                className="flex items-center gap-2.5 bg-ndfm-gold/10 hover:bg-ndfm-gold border border-ndfm-gold/40 hover:border-ndfm-gold text-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3.5 rounded-full transition-all duration-300 shadow-lg hover:shadow-gold w-full sm:w-auto justify-center"
              >
                <Icon size={16} /> {a.label} <ArrowRight size={13} />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}