import { useNavigate } from "react-router-dom";
import { Play, Calendar } from "lucide-react";
import { useTenant } from "@/context/TenantContext";

const HERO_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg";

export default function Hero() {
  const navigate = useNavigate();
  const { currentCampus } = useTenant();
  const campusName = currentCampus?.name || "Michigan";

  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* === MOBILE HERO — Ultra-Compact === */}
      <div className="lg:hidden relative flex flex-col items-center justify-end px-6 pb-4" style={{ height: '20vh', minHeight: '140px' }}>
        <div className="absolute inset-0 overflow-hidden">
          <img src={HERO_IMAGE} alt="Nación de Fe Michigan" className="w-full h-full object-cover" fetchpriority="high" decoding="async" style={{ transform: 'translateZ(0)', filter: 'brightness(0.8) saturate(1.4)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0908]/30 via-[#0F0D0B]/40 to-[#171411]" />
        </div>

        <div className="relative z-10 text-center w-full max-w-[400px]">
          <h1 className="tracking-[-0.02em] leading-[0.88]" style={{ fontSize: "clamp(30px,8vw,44px)", letterSpacing: "-0.5px", fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, background: "linear-gradient(135deg, #e8e8ec 0%, #c0c0c8 25%, #f0f0f4 50%, #a8a8b4 75%, #d8d8e0 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Nación de Fe
          </h1>
          <h2 className="font-sans font-bold text-ndfm-gold tracking-wide leading-[1] mt-0.5" style={{ fontSize: "clamp(13px,3.5vw,18px)" }}>
            {campusName}
          </h2>

          <div className="flex gap-2.5 justify-center mt-2.5">
            <button
              onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }}
              className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-5 py-2 rounded-full shadow-gold hover:bg-ndfm-gold-light active:scale-[0.97] transition-all flex items-center gap-1.5"
            >
              <Calendar size={12} /> Eventos
            </button>
            <button
              onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
              className="border border-ndfm-gold/40 text-ndfm-gold font-sans font-semibold text-[11px] px-5 py-2 rounded-full hover:bg-ndfm-gold/10 active:scale-[0.97] transition-all flex items-center gap-1.5"
            >
              <Play size={12} /> En Vivo
            </button>
          </div>
        </div>
      </div>

      {/* === DESKTOP HERO — Full immersive === */}
      <div className="hidden lg:flex relative h-[75vh] min-h-[500px] items-center justify-center">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Nación de Fe Michigan" className="w-full h-full object-cover" fetchpriority="high" decoding="async" style={{ filter: 'brightness(0.8) saturate(1.4)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.4)] via-[rgba(15,13,11,0.2)] to-[rgba(15,13,11,0.85)]" />
        </div>

        <div className="relative z-10 text-center px-6 max-w-[800px] mx-auto">
          <h1 className="mb-2 tracking-[-0.02em]" style={{ fontSize: "clamp(56px,8vw,100px)", lineHeight: 0.90, fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, background: "linear-gradient(135deg, #e8e8ec 0%, #c0c0c8 25%, #f0f0f4 50%, #a8a8b4 75%, #d8d8e0 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Nación de Fe
          </h1>
          <h2 className="font-sans font-bold text-ndfm-gold tracking-wide" style={{ fontSize: "clamp(28px,4vw,48px)", lineHeight: 0.95 }}>
            {campusName}
          </h2>

          <div className="flex items-center justify-center gap-4 my-6">
            <div className="w-12 h-px bg-ndfm-gold/40" />
            <div className="w-2 h-2 rounded-full bg-ndfm-gold" />
            <div className="w-12 h-px bg-ndfm-gold/40" />
          </div>

          <p className="font-sans text-[12px] font-bold tracking-[5px] text-white/50 uppercase mb-3">
            Red Apostólica UCDH
          </p>
          <p className="font-serif text-white/60 text-[18px] leading-relaxed max-w-[500px] mx-auto mb-10">
            Casa Apostólica de Avivamiento — Discipulando naciones desde {campusName}.
          </p>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }}
              className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all"
            >
              Próximos Eventos →
            </button>
            <button
              onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
              className="border border-ndfm-gold/50 text-ndfm-gold font-sans font-semibold text-[14px] px-8 py-4 rounded-full hover:bg-ndfm-gold/10 transition-all"
            >
              Ver En Vivo
            </button>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 right-8 flex flex-col items-center gap-2 z-10 animate-scroll-pulse">
          <span className="font-sans text-[9px] tracking-[3px] text-white/30 uppercase rotate-90 origin-center mb-4">scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
        </div>
      </div>
    </section>
  );
}