import { useNavigate } from "react-router-dom";
import { Heart, ArrowRight, DollarSign, Gift } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";
import AnimatedIcon from "./AnimatedIcon";

export default function GivingSection() {
  const navigate = useNavigate();
  const go = () => { navigate("/donaciones"); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-4 lg:py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative rounded-2xl lg:rounded-[2rem] overflow-hidden border border-[rgba(209,171,92,0.25)] shadow-xl group">
        <img src="https://images.unsplash.com/photo-1459183885421-5cc683b8dbba?w=1400&q=80" alt="Giving" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/95 via-[#171411]/80 to-[#171411]/50" />
        
        <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex-1">
            <span className="inline-flex items-center gap-1.5 bg-ndfm-gold/20 text-ndfm-gold font-sans text-[9px] font-bold tracking-[2px] uppercase px-3 py-1.5 rounded-full border border-ndfm-gold/30 mb-3">
              <Heart size={10} /> GENEROSIDAD
            </span>
            <h3 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight mb-2">
              Da con Propósito
            </h3>
            <p className="font-serif text-white/60 text-[13px] leading-relaxed max-w-[400px] mb-4">
              Tu ofrenda transforma vidas, comunidades y naciones. Cada semilla es un paso de fe.
            </p>
            
            <div className="flex flex-wrap gap-2 mb-5">
              {[
                { icon: DollarSign, text: "Diezmos" },
                { icon: Gift, text: "Semillas" },
                { icon: Heart, text: "Misiones" },
              ].map(item => (
                <span key={item.text} className="flex items-center gap-1.5 bg-white/8 border border-white/10 text-white/60 font-sans text-[10px] font-bold px-3 py-1.5 rounded-full">
                  <item.icon size={11} className="text-ndfm-gold" /> {item.text}
                </span>
              ))}
            </div>

            <button onClick={go} className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              Dar Ahora <ArrowRight size={14} />
            </button>
          </div>
          
          <div className="hidden md:flex flex-col items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-md">
            <AnimatedIcon icon={Heart} size={24} containerSize="w-12 h-12" gradient="gold" animate={true} />
            <span className="font-sans text-[10px] text-white/40 text-center">Transacción segura<br/>También puedes dar en persona</span>
          </div>
          <UcdhWatermark className="absolute bottom-3 right-3 w-10 h-10 z-0" />
        </div>
      </div>
    </section>
  );
}