import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

const PILLS = [
  {
    label: "Red Apostólica FCD",
    sub: "El Diseño de Hijos del Padre",
    href: "/apostoles",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
  },
  {
    label: "Ap. Rafael Mojica",
    sub: "Apóstol · Fundador",
    href: "/apostoles",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
  },
  {
    label: "Ap. Claribel Mojica",
    sub: "Apóstol · Cofundadora",
    href: "/ap-claribel-mojica",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
  },
];

export default function ApostolicNetworkPills() {
  const navigate = useNavigate();

  return (
    <section className="py-4 lg:py-6 px-4 lg:px-20">
      <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row gap-2.5">
        {PILLS.map((pill, i) => (
          <motion.button
            key={pill.label}
            onClick={() => { navigate(pill.href); window.scrollTo(0, 0); }}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="flex items-center gap-3 flex-1 p-2.5 rounded-xl bg-ndfm-surface border border-white/8 hover:border-ndfm-gold/30 hover:bg-[rgba(209,171,92,0.06)] transition-all group active:scale-[0.97]"
          >
            <img
              src={pill.image}
              alt={pill.label}
              className="w-11 h-11 rounded-lg object-cover object-top border border-ndfm-gold/20 shadow-md shrink-0 group-hover:border-ndfm-gold/50 transition-colors"
            />
            <div className="text-left flex-1 min-w-0">
              <p className="font-sans text-[13px] font-bold text-white group-hover:text-ndfm-gold transition-colors truncate leading-tight">
                {pill.label}
              </p>
              <p className="font-sans text-[10px] text-white/35 truncate leading-tight mt-0.5">
                {pill.sub}
              </p>
            </div>
            <ChevronRight size={14} className="text-white/20 group-hover:text-ndfm-gold shrink-0 transition-colors" />
          </motion.button>
        ))}
      </div>
    </section>
  );
}