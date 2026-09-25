import { useNavigate } from "react-router-dom";
import { Church, ChevronRight } from "lucide-react";

const NETWORK = { label: "Red Apostólica Despertar", sub: "Awaken Apostolic Network", href: "/red-ucdh", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/9313090ec_Image3.jpg" };

export default function LuminaNetworkSelector() {
  const navigate = useNavigate();
  return (
    <button onClick={() => { navigate(NETWORK.href); window.scrollTo(0, 0); }}
      className="relative w-full overflow-hidden rounded-2xl border border-ndfm-gold/20 bg-gradient-to-br from-ndfm-gold/10 to-amber-500/5 p-4 text-left group hover:scale-[1.01] active:scale-[0.99] transition-all">
      <img src={NETWORK.image} alt="" className="absolute -right-6 -top-4 w-28 h-28 rounded-full opacity-15 object-cover object-top" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <Church size={14} className="text-ndfm-gold" />
          <h4 className="font-sans text-[13px] font-bold text-white group-hover:text-ndfm-gold transition-colors">{NETWORK.label}</h4>
        </div>
        <p className="font-sans text-[10px] text-white/35">{NETWORK.sub}</p>
        <div className="flex items-center gap-1 mt-2 text-ndfm-gold font-sans text-[10px] font-bold">Ver Hub <ChevronRight size={11} /></div>
      </div>
    </button>
  );
}