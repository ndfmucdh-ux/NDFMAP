import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const SLIDES = [
  {
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/89452f5b8_NaciondeFeMUCDHMain.jpg",
    title: "Somos hijos del Padre",
    subtitle: "Una iglesia que discipula naciones desde Michigan.",
    href: "/onboarding",
    cta: "Conoce más",
  },
  {
    image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/124c1223d_generated_image.png",
    title: "Ven y experimenta",
    subtitle: "Adoración, Palabra y comunidad genuina te esperan. Domingos 11 AM.",
    href: "/visita",
    cta: "Planea tu visita",
  },
  {
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80",
    title: "Crece en tu fe",
    subtitle: "Discipulado bíblico, rutas de aprendizaje y planes de lectura.",
    href: "/devocionales",
    cta: "Explorar",
  },
];

export default function HeroSlider() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => setCurrent(c => (c + 1) % SLIDES.length), 5000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const goTo = (href) => { navigate(href); window.scrollTo({ top: 0 }); };

  return (
    <section className="py-4 lg:py-8 px-4 lg:px-20 max-w-[1200px] mx-auto">
      <div className="relative h-[160px] md:h-[200px] rounded-[1.5rem] overflow-hidden border border-white/10 shadow-xl">
        {/* Slides */}
        {SLIDES.map((s, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-700 ease-in-out"
            style={{ opacity: i === current ? 1 : 0, pointerEvents: i === current ? "auto" : "none" }}
          >
            <img src={s.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/90 via-[#171411]/60 to-[#171411]/30" />
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 flex items-center h-full px-6 md:px-10">
          <div className="max-w-[420px]">
            <h3 className="font-serif font-bold text-white text-[20px] md:text-[26px] leading-tight mb-1">
              {SLIDES[current].title}
            </h3>
            <p className="font-sans text-[12px] md:text-[13px] text-white/55 leading-relaxed mb-4 line-clamp-2">
              {SLIDES[current].subtitle}
            </p>
            <button
              onClick={() => goTo(SLIDES[current].href)}
              className="inline-flex items-center gap-1.5 bg-ndfm-gold/15 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[11px] font-bold px-4 py-2 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all"
            >
              {SLIDES[current].cta} <ChevronRight size={13} />
            </button>
          </div>
        </div>

        {/* Dots */}
        <div className="absolute bottom-3 right-4 flex gap-1.5 z-10">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrent(i); clearInterval(intervalRef.current); intervalRef.current = setInterval(() => setCurrent(c => (c + 1) % SLIDES.length), 5000); }}
              className={`transition-all duration-300 rounded-full ${i === current ? "w-5 h-1.5 bg-ndfm-gold" : "w-1.5 h-1.5 bg-white/25"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}