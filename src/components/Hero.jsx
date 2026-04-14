import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SLIDES = [
  {
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/89452f5b8_NaciondeFeMUCDHMain.jpg",
    tag: "NACIÓN DE FE MICHIGAN",
    title: "Somos hijos del Padre",
    subtitle: "Una iglesia que discipula naciones desde Michigan.",
  },
  {
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/124c1223d_generated_image.png",
    tag: "DOMINGOS 11:00 AM",
    title: "Ven y experimenta",
    subtitle: "Adoración, Palabra y comunidad genuina te esperan.",
  },
  {
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1800&q=85",
    tag: "UCDH — FORMACIÓN",
    title: "Crece en tu fe",
    subtitle: "Discipulado bíblico para toda la familia.",
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  const slide = SLIDES[current];

  return (
    <section id="inicio" className="relative h-[100dvh] min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        {SLIDES.map((s, i) => (
          <div key={i} className={`absolute inset-0 transition-all duration-[1800ms] ease-in-out ${i === current ? "opacity-100 scale-100" : "opacity-0 scale-105"}`}>
            <img src={s.image} alt="" className="w-full h-full object-cover animate-ken-burns" />
            <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.55)] via-[rgba(15,13,11,0.3)] to-[rgba(15,13,11,0.9)]" />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-[800px] mx-auto">
        <span className="inline-block font-sans text-[10px] font-bold tracking-[4px] text-ndfm-gold uppercase mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          {slide.tag}
        </span>
        <h1
          className="font-serif font-black text-white mb-6 animate-fade-up"
          style={{ fontSize: "clamp(42px,8vw,88px)", lineHeight: 1.0, animationDelay: "0.25s" }}
        >
          {slide.title}
        </h1>
        <div className="w-10 h-0.5 bg-ndfm-gold mx-auto mb-6 animate-fade-up" style={{ animationDelay: "0.4s" }} />
        <p className="font-serif text-white/70 text-[18px] leading-[1.8] mb-10 max-w-[560px] mx-auto animate-fade-up" style={{ animationDelay: "0.5s" }}>
          {slide.subtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up" style={{ animationDelay: "0.65s" }}>
          <button
            onClick={() => { navigate("/calendario"); window.scrollTo({ top: 0 }); }}
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
          >
            Próximos Eventos →
          </button>
          <button
            onClick={() => { navigate("/transmision"); window.scrollTo({ top: 0 }); }}
            className="border border-[rgba(209,171,92,0.5)] text-ndfm-gold font-sans font-semibold text-[14px] px-8 py-4 rounded-full hover:bg-[rgba(209,171,92,0.1)] transition-all duration-200"
          >
            Ver En Vivo
          </button>
        </div>
      </div>

      {/* Slide dots */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`transition-all duration-300 rounded-full ${i === current ? "w-6 h-1.5 bg-ndfm-gold" : "w-1.5 h-1.5 bg-white/30"}`} />
        ))}
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 right-8 flex flex-col items-center gap-2 z-10 animate-scroll-pulse hidden lg:flex">
        <span className="font-sans text-[9px] tracking-[3px] text-white/30 uppercase rotate-90 origin-center mb-4">scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
      </div>
    </section>
  );
}