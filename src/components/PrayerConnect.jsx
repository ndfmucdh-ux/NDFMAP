import { useNavigate } from "react-router-dom";
import { Heart, ArrowRight, MessageCircle } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";

export default function PrayerConnect() {
  const navigate = useNavigate();
  const go = () => { navigate("/peticiones"); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-4 lg:py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative rounded-2xl lg:rounded-[2rem] overflow-hidden border border-[rgba(209,171,92,0.2)] shadow-xl group">
        <img src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1400&q=80" alt="Personas orando juntas" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/95 via-[#171411]/85 to-[#171411]/50" />
        
        <div className="relative z-10 p-6 md:p-8">
          <span className="inline-flex items-center gap-1.5 bg-ndfm-gold/20 text-ndfm-gold font-sans text-[9px] font-bold tracking-[2px] uppercase px-3 py-1.5 rounded-full border border-ndfm-gold/30 mb-3">
            <Heart size={10} /> ORACIÓN
          </span>
          <h3 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight mb-2">
            ¿Necesitas Oración?
          </h3>
          <p className="font-serif text-white/60 text-[13px] leading-relaxed max-w-[420px] mb-5">
            Creemos en el poder de la oración intercesora. Comparte tu petición y nuestro equipo orará contigo. No estás solo.
          </p>
          
          <div className="flex flex-wrap gap-3">
            <button onClick={go} className="inline-flex min-h-11 items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-[transform,background-color,box-shadow] active:scale-[0.97] motion-reduce:transition-none">
              <Heart size={14} /> Enviar Petición
            </button>
            <button onClick={() => { navigate("/canal-oracion"); window.scrollTo({ top: 0 }); }} className="inline-flex items-center gap-2 bg-white/8 text-white/70 font-sans font-bold text-[13px] px-5 py-3 rounded-full border border-white/15 hover:border-ndfm-gold/30 transition-all">
              <MessageCircle size={14} /> Canal de Oración <ArrowRight size={12} />
            </button>
            <button onClick={() => { navigate("/circulos-oracion"); window.scrollTo({ top: 0 }); }} className="inline-flex items-center gap-2 bg-white/8 text-white/70 font-sans font-bold text-[13px] px-5 py-3 rounded-full border border-white/15 hover:border-ndfm-gold/30 transition-all">
              <MessageCircle size={14} /> Círculos de Oración <ArrowRight size={12} />
            </button>
          </div>
          <UcdhWatermark className="absolute bottom-3 right-3 w-10 h-10 z-0" />
        </div>
      </div>
    </section>
  );
}