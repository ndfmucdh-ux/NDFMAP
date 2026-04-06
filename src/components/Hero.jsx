import { useEffect, useRef } from "react";

export default function Hero() {
  const contentRef = useRef(null);

  const scrollTo = (href) => {
    const el = document.querySelector(href);
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
  };

  return (
    <section id="inicio" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Video / Image background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&q=80"
          alt="Worship"
          className="w-full h-full object-cover animate-ken-burns" />
        
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(23,20,17,0.72)] via-[rgba(23,20,17,0.65)] to-[rgba(23,20,17,0.80)]" />
      </div>

      {/* Ambient orbs */}
      <div className="absolute top-[-200px] right-[-200px] w-[700px] h-[700px] rounded-full bg-radial-gold-1 pointer-events-none z-[1]" />
      <div className="absolute bottom-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-radial-gold-2 pointer-events-none z-[1]" />

      {/* Content */}
      <div ref={contentRef} className="relative z-[2] max-w-[800px] text-center px-6 pt-20">
        <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          BIENVENIDO A NDFM-UCDH
        </span>
        <h1 className="text-white mb-4 text-base font-black animate-fade-up" style={{ animationDelay: "0.35s", fontSize: "clamp(44px,7vw,80px)", lineHeight: 1.08 }}>
          Nación de Fe Michigan
        </h1>
        <p className="font-serif italic text-white/75 mb-5 animate-fade-up" style={{ animationDelay: "0.45s", fontSize: "clamp(18px,2.5vw,26px)" }}>
          Diseño · Paternidad · Reino · Gobierno
        </p>
        <div className="w-12 h-0.5 bg-ndfm-gold mx-auto mb-6 animate-fade-up" style={{ animationDelay: "0.55s" }} />
        <p className="font-serif text-white/70 max-w-[560px] mx-auto mb-10 leading-[1.85] text-[17px] animate-fade-up" style={{ animationDelay: "0.65s" }}>
          Hay un lugar para ti aquí. Una comunidad de fe, propósito y transformación que te espera.
        </p>
        <div className="flex gap-4 justify-center flex-wrap animate-fade-up" style={{ animationDelay: "0.78s" }}>
          <button
            onClick={() => scrollTo("#visita")}
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] hover:shadow-gold-lg active:scale-[0.97] transition-all duration-200">
            
            Planear Mi Visita →
          </button>
          <button
            onClick={() => scrollTo("#envivo")}
            className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.65)] font-sans font-bold text-[15px] px-8 py-4 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] active:scale-[0.97] transition-all duration-200">
            
            Ver en Vivo ▶
          </button>
        </div>
      </div>

      {/* Service times - bottom left */}
      <div className="absolute bottom-10 left-8 lg:left-16 z-[2] hidden md:block animate-fade-up" style={{ animationDelay: "1.1s" }}>
        <span className="block font-sans text-[11px] font-bold text-ndfm-gold tracking-wider mb-1">Próximos Servicios:</span>
        <span className="font-sans text-[12px] text-white/50">Domingo 10:00 AM · Jueves 7:00 PM · Viernes 7:30 PM</span>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[2] flex flex-col items-center gap-2 animate-fade-up" style={{ animationDelay: "1.3s" }}>
        <div className="w-px h-12 bg-gradient-to-b from-ndfm-gold to-transparent" />
        <div className="w-1.5 h-1.5 rounded-full bg-ndfm-gold animate-scroll-pulse" />
      </div>
    </section>);

}