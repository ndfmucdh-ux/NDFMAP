import { useNavigate } from "react-router-dom";
import { Radio, Play } from "lucide-react";

export default function LivestreamSection() {
  const navigate = useNavigate();
  return (
    <section className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
      <div className="max-w-[1200px] mx-auto">
        <div className="relative bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl lg:rounded-[2rem] overflow-hidden group">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1400&q=80" alt="" className="w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-r from-ndfm-surface via-ndfm-surface/80 to-transparent" />
          </div>
          <div className="relative z-10 grid lg:grid-cols-2 gap-0">
            <div className="p-10 lg:p-16 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="font-sans text-[10px] font-bold tracking-[3px] text-red-400 uppercase">Domingos 11:00 AM</span>
              </div>
              <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(28px,4vw,44px)", lineHeight: 1.1 }}>
                Síguenos<br />En Vivo
              </h2>
              <p className="font-serif text-white/60 text-[15px] leading-relaxed mb-8">Únete a nuestra transmisión en vivo cada domingo desde cualquier parte del mundo.</p>
              <div className="flex gap-3 flex-wrap">
                <button onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                  <Radio size={14} /> Ver En Vivo
                </button>
                <a href="https://www.youtube.com/@naciondefe" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border border-white/20 text-white/70 font-sans font-semibold text-[13px] px-6 py-3 rounded-full hover:border-white/40 transition-all">
                  <Play size={14} /> YouTube
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}