import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Crown, ChevronRight } from "lucide-react";

const PILLS = [
  {
    label: "Red Apostólica FCD",
    sub: "El Diseño de Hijos del Padre",
    href: "/apostoles",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png",
    gradient: "from-purple-500/25 to-violet-500/10",
    border: "border-purple-400/25",
    accent: "text-purple-300",
    badge: "bg-purple-500/20 text-purple-300 border-purple-400/25",
  },
  {
    label: "Ap. Rafael Mojica",
    sub: "Apóstol · Fundador",
    href: "/apostoles",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/8e86d93ee_Papaphoto12.jpg",
    gradient: "from-ndfm-gold/25 to-amber-500/10",
    border: "border-ndfm-gold/25",
    accent: "text-ndfm-gold",
    badge: "bg-ndfm-gold/20 text-ndfm-gold border-ndfm-gold/25",
  },
  {
    label: "Ap. Claribel Mojica",
    sub: "Apóstol · Cofundadora",
    href: "/ap-claribel-mojica",
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/54f6c87b6_MomPhoto13.jpg",
    gradient: "from-rose-500/25 to-pink-500/10",
    border: "border-rose-400/25",
    accent: "text-rose-300",
    badge: "bg-rose-500/20 text-rose-300 border-rose-400/25",
  },
];

export default function ApostolicNetworkPills() {
  const navigate = useNavigate();

  return (
    <section className="py-6 lg:py-10 px-4 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-6">
          <span className="inline-block font-sans text-[9px] font-black tracking-[4px] text-ndfm-gold uppercase mb-2">COBERTURA APOSTÓLICA</span>
          <h2 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight">Red Apostólica FCD</h2>
          <div className="w-10 h-0.5 bg-ndfm-gold mx-auto mt-2 rounded-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          {PILLS.map((pill, i) => (
            <motion.button
              key={pill.label}
              onClick={() => { navigate(pill.href); window.scrollTo(0, 0); }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`relative group overflow-hidden rounded-2xl border bg-gradient-to-br ${pill.gradient} ${pill.border} text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_12px_40px_rgba(209,171,92,0.15)] active:scale-[0.98]`}
            >
              {/* Image */}
              <div className="relative h-[180px] sm:h-[200px] overflow-hidden">
                <img
                  src={pill.image}
                  alt={pill.label}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.05] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806] via-[#0A0806]/40 to-transparent" />
                {/* Badge */}
                <span className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-sans text-[9px] font-black tracking-wider uppercase border backdrop-blur-sm ${pill.badge}`}>
                  <Crown size={10} /> {i === 0 ? "Red FCD" : "Apóstol"}
                </span>
              </div>

              {/* Content */}
              <div className="relative z-10 p-4 -mt-6">
                <h3 className={`font-serif font-bold text-[15px] md:text-[17px] leading-tight text-white group-hover:${pill.accent.replace('text-', 'text-')} transition-colors mb-1`}>
                  {pill.label}
                </h3>
                <p className="font-sans text-white/45 text-[11px] mb-2">{pill.sub}</p>
                <span className={`inline-flex items-center gap-1 font-sans text-[10px] font-bold ${pill.accent} group-hover:gap-2 transition-all`}>
                  Ver más <ChevronRight size={12} />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}