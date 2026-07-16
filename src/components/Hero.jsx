import { Link } from "react-router-dom";
import { useTenant } from "@/context/TenantContext";

const HERO_IMAGE = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg";

export default function Hero() {
  const { currentCampus } = useTenant();
  const campusName = currentCampus?.name || "Michigan";

  return (
    <section id="inicio" aria-label="Hero principal" className="relative overflow-hidden">
      {/* === MOBILE HERO — Compact, no buttons === */}
      <div className="lg:hidden relative flex flex-col items-center justify-center px-6" style={{ height: '30svh', minHeight: '220px', paddingTop: 'calc(env(safe-area-inset-top) + 40px)', paddingBottom: 20 }}>
        <div className="absolute inset-0 overflow-hidden">
          <img src={HERO_IMAGE} alt="Nación de Fe Michigan" className="w-full h-full object-cover" fetchPriority="high" decoding="async" style={{ transform: 'translateZ(0)', filter: 'brightness(0.8) saturate(1.4)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0908]/30 via-[#0F0D0B]/40 to-[#171411]" />
        </div>

        <div className="relative z-10 text-center w-full max-w-[400px]">
          <h1 className="tracking-[-0.02em] leading-[0.88]" style={{ fontSize: "clamp(38px,10vw,52px)", letterSpacing: "-0.5px", fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, background: "linear-gradient(135deg, #e8e8ec 0%, #c0c0c8 25%, #f0f0f4 50%, #a8a8b4 75%, #d8d8e0 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Nación de Fe
          </h1>
          <p className="font-sans font-bold text-ndfm-gold tracking-wide leading-[1] mt-3" style={{ fontSize: "clamp(14px,3.8vw,20px)" }}>
            {campusName}
          </p>
          <Link to="/onboarding" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-ndfm-gold px-5 font-sans text-[12px] font-bold text-ndfm-dark shadow-gold transition-[transform,background-color] duration-200 active:scale-95 motion-reduce:transition-none">
            Planear mi visita
          </Link>
        </div>
      </div>

      {/* === DESKTOP HERO — Full immersive === */}
      <div className="hidden lg:flex relative h-[75vh] min-h-[500px] items-center justify-center">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Nación de Fe Michigan" className="w-full h-full object-cover" fetchPriority="high" decoding="async" style={{ filter: 'brightness(0.8) saturate(1.4)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.4)] via-[rgba(15,13,11,0.2)] to-[rgba(15,13,11,0.85)]" />
        </div>

        <div className="relative z-10 text-center px-6 max-w-[800px] mx-auto">
          <h1 className="mb-2 tracking-[-0.02em]" style={{ fontSize: "clamp(56px,8vw,100px)", lineHeight: 0.90, fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, background: "linear-gradient(135deg, #e8e8ec 0%, #c0c0c8 25%, #f0f0f4 50%, #a8a8b4 75%, #d8d8e0 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Nación de Fe
          </h1>
          <p className="font-sans font-bold text-ndfm-gold tracking-wide mt-3" style={{ fontSize: "clamp(28px,4vw,48px)", lineHeight: 0.95 }}>
            {campusName}
          </p>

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

          {/* Buttons removed — live system handles streaming announcements */}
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