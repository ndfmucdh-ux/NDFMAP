import { useNavigate } from "react-router-dom";
import { Radio, Play } from "lucide-react";
import UcdhWatermark from "./UcdhWatermark";

export default function LivestreamSection() {
  const navigate = useNavigate();
  return (
    <section className="py-4 lg:py-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative rounded-2xl lg:rounded-[2rem] overflow-hidden border border-[rgba(209,171,92,0.25)] shadow-xl group">
        <img src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1400&q=80" alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" style={{ filter: "brightness(0.8) saturate(1.4)" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/95 via-[#171411]/80 to-[#171411]/50" />

        <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="inline-flex items-center gap-1.5 bg-red-500/20 text-red-400 font-sans text-[9px] font-bold tracking-[2px] uppercase px-3 py-1.5 rounded-full border border-red-500/30">
                <Radio size={10} /> DOMINGOS 10:00 AM
              </span>
            </div>
            <h3 className="font-serif font-black text-white text-[22px] md:text-[28px] leading-tight mb-2">
              Síguenos En Vivo
            </h3>
            <p className="font-serif text-white/60 text-[13px] leading-relaxed max-w-[400px] mb-4">
              Únete a nuestra transmisión en vivo cada domingo desde cualquier parte del mundo.
            </p>
            <div className="flex gap-3 flex-wrap">
              <button onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
                className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                <Radio size={14} /> Ver En Vivo
              </button>
              <a href="https://www.youtube.com/@NaciondeFeMichigan" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 border border-white/20 text-white/70 font-sans font-semibold text-[13px] px-6 py-3 rounded-full hover:border-white/40 transition-all">
                <Play size={14} /> YouTube
              </a>
            </div>
          </div>
          <UcdhWatermark className="absolute bottom-3 right-3 w-10 h-10 z-0" />
        </div>
      </div>
    </section>
  );
}