import { useNavigate } from "react-router-dom";
import { Play, Calendar } from "lucide-react";
import { useTenant } from "@/context/TenantContext";
import SacredRibbons from "./effects/SacredRibbons";

const HERO_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg";

export default function Hero() {
  const navigate = useNavigate();
  const { currentCampus } = useTenant();
  const campusName = currentCampus?.name || "Michigan";

  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* === MOBILE HERO — Compact === */}
      <div className="lg:hidden relative flex flex-col items-center justify-center px-6" style={{ height: '32vh', minHeight: '200px' }}>
        <div className="absolute inset-0 overflow-hidden">
          <img src={HERO_IMAGE} alt="Nación de Fe Michigan" className="w-full h-full object-cover" fetchpriority="high" decoding="async" style={{ transform: 'translateZ(0)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0908]/50 via-[#0F0D0B]/35 to-[#171411]" />
        </div>
        <SacredRibbons />

        <div className="relative z-10 text-center w-full max-w-[400px]">
          <div className="mb-2">
            <img
              src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
              alt="NDFM"
              className="w-11 h-11 rounded-full mx-auto shadow-[0_0_30px_rgba(209,171,92,0.3)] border-2 border-ndfm-gold/40"
            />
          </div>

          <h1 className="font-serif font-black text-white tracking-tight leading-[0.95]" style={{ fontSize: "clamp(26px,7vw,36px)" }}>
            Nación de Fe
          </h1>
          <h2 className="font-serif font-black text-ndfm-gold tracking-tight leading-[0.95] mt-1" style={{ fontSize: "clamp(14px,3.5vw,20px)" }}>
            {campusName}
          </h2>

          <p className="font-sans text-[9px] font-bold tracking-[3px] text-white/40 uppercase mt-2">
            Red Apostólica UCDH
          </p>

          <div className="flex gap-3 justify-center mt-4">
            <button
              onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }}
              className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light active:scale-[0.97] transition-all flex items-center gap-1.5"
            >
              <Calendar size={13} /> Eventos
            </button>
            <button
              onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
              className="border border-ndfm-gold/40 text-ndfm-gold font-sans font-semibold text-[11px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold/10 active:scale-[0.97] transition-all flex items-center gap-1.5"
            >
              <Play size={13} /> En Vivo
            </button>
          </div>
        </div>
      </div>

      {/* === DESKTOP HERO — Full immersive === */}
      <div className="hidden lg:flex relative h-[85vh] min-h-[600px] items-center justify-center">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Nación de Fe Michigan" className="w-full h-full object-cover" fetchpriority="high" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.5)] via-[rgba(15,13,11,0.25)] to-[rgba(15,13,11,0.9)]" />
        </div>
        <SacredRibbons />

        <div className="relative z-10 text-center px-6 max-w-[800px] mx-auto">
          <img
            src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
            alt="NDFM"
            className="w-20 h-20 rounded-full mx-auto mb-6 shadow-[0_0_60px_rgba(209,171,92,0.35)] border-2 border-ndfm-gold/40"
          />
          <h1 className="font-serif font-black text-white mb-2" style={{ fontSize: "clamp(48px,7vw,88px)", lineHeight: 0.95 }}>
            Nación de Fe
          </h1>
          <h2 className="font-serif font-black text-ndfm-gold" style={{ fontSize: "clamp(28px,4vw,48px)", lineHeight: 0.95 }}>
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