import { useNavigate } from "react-router-dom";
import { Church, ChevronRight } from "lucide-react";

const NETWORKS = [
  { label: "Red Ap. FCD", sub: "El Diseño de Hijos del Padre", href: "/red-fcd", color: "from-purple-500/10 to-indigo-500/5 border-purple-500/20", accent: "text-purple-400", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png" },
  { label: "Red Ap. UCDH", sub: "Una Casa de Hijos", href: "/red-ucdh", color: "from-ndfm-gold/10 to-amber-500/5 border-ndfm-gold/20", accent: "text-ndfm-gold", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png" },
];

export default function LuminaNetworkSelector() {
  const navigate = useNavigate();

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {NETWORKS.map(n => (
        <button key={n.label} onClick={() => { navigate(n.href); window.scrollTo(0, 0); }}
          className={`relative overflow-hidden bg-gradient-to-br ${n.color} rounded-2xl p-4 text-left group border hover:scale-[1.01] active:scale-[0.99] transition-all`}>
          <img src={n.image} alt="" className="absolute -right-6 -top-4 w-28 h-28 rounded-full opacity-15 object-cover object-top" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <Church size={14} className={n.accent} />
              <h4 className="font-sans text-[13px] font-bold text-white group-hover:text-ndfm-gold transition-colors">{n.label}</h4>
            </div>
            <p className="font-sans text-[10px] text-white/35">{n.sub}</p>
            <div className={`flex items-center gap-1 mt-2 ${n.accent} font-sans text-[10px] font-bold`}>
              Ver Hub <ChevronRight size={11} />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}