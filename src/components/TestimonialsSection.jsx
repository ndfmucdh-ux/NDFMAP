import { useState, useEffect, useRef } from "react";

const testimonials = [
  {
    quote: "Llegué quebrantada y sin esperanza. NDFM fue el lugar donde el Padre restauró mi familia y me dio un nuevo propósito. Hoy camino con fe.",
    name: "María González",
    role: "Ministerio de Mujeres",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
  },
  {
    quote: "Los jóvenes NDFM me enseñaron que la fe no es aburrida. Encontré mis mejores amigos y encontré al Padre al mismo tiempo.",
    name: "Carlos Jiménez",
    role: "YouthVerse",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
  },
  {
    quote: "Llegamos como familia sin dirección. Esta iglesia nos dio estructura, comunidad y una fe que ahora transmitimos a nuestros hijos.",
    name: "Roberto y Ana Torres",
    role: "Matrimonios de Influencia",
    avatar: "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=200&q=80",
  },
  {
    quote: "El discipulado en NDFM transformó mi manera de ver a Dios. Entendí que el Padre tiene un diseño específico para mi vida.",
    name: "José Ramírez",
    role: "Hijos del Rey",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
  },
  {
    quote: "Nunca imaginé que una iglesia me haría sentir tan bienvenida. Desde el primer domingo sentí que era mi hogar espiritual.",
    name: "Daniela Morales",
    role: "Hijas del Rey",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const sectionRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const go = (idx) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 300);
    resetTimer();
  };

  const resetTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % testimonials.length);
    }, 5000);
  };

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, []);

  const t = testimonials[current];

  return (
    <section ref={sectionRef} className="bg-ndfm-cream py-20 px-6 lg:px-20 overflow-hidden">
      <div className="max-w-[1200px] mx-auto">
        <div className={`text-center mb-14 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">HISTORIAS DE FE</span>
          <h2 className="font-serif font-bold text-ndfm-dark mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Vidas Transformadas
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        {/* Featured carousel */}
        <div className={`max-w-[780px] mx-auto mb-12 transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>
          <div className={`bg-white rounded-3xl p-10 shadow-lg border border-[rgba(224,214,194,0.6)] text-center transition-all duration-300 ${animating ? "opacity-0 scale-[0.97]" : "opacity-100 scale-100"}`}>
            <span className="block font-serif font-black text-ndfm-gold mb-4" style={{ fontSize: "80px", lineHeight: 0.5 }}>"</span>
            <p className="font-serif italic text-ndfm-gray text-[18px] leading-[1.85] mb-8 max-w-[600px] mx-auto">
              {t.quote}
            </p>
            <div className="flex items-center justify-center gap-4 pt-6 border-t border-[rgba(224,214,194,0.5)]">
              <img src={t.avatar} alt={t.name} className="w-14 h-14 rounded-full object-cover ring-2 ring-ndfm-gold" />
              <div className="text-left">
                <p className="font-sans font-bold text-ndfm-dark text-[15px]">{t.name}</p>
                <p className="font-sans text-[12px] text-ndfm-gray">{t.role}</p>
              </div>
            </div>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2.5 mt-6">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                className={`rounded-full transition-all duration-300 ${i === current ? "bg-ndfm-gold w-8 h-2.5" : "bg-ndfm-gray/30 w-2.5 h-2.5 hover:bg-ndfm-gold/50"}`}
              />
            ))}
          </div>
        </div>

        {/* Side cards */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 transition-all duration-700 delay-400 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>
          {[0, 1, 2].map((offset) => {
            const idx = (current + offset + 1) % testimonials.length;
            const card = testimonials[idx];
            return (
              <button
                key={idx}
                onClick={() => go(idx)}
                className="bg-white rounded-2xl p-6 shadow-sm border border-[rgba(224,214,194,0.6)] hover:shadow-md hover:border-[rgba(209,171,92,0.4)] hover:scale-[1.02] transition-all duration-200 text-left"
              >
                <p className="font-serif italic text-ndfm-gray text-[13px] leading-[1.7] mb-4 line-clamp-3">{card.quote}</p>
                <div className="flex items-center gap-2.5 pt-3 border-t border-[rgba(224,214,194,0.5)]">
                  <img src={card.avatar} alt={card.name} className="w-8 h-8 rounded-full object-cover ring-1 ring-ndfm-gold" />
                  <div>
                    <p className="font-sans font-bold text-ndfm-dark text-[12px]">{card.name}</p>
                    <p className="font-sans text-[10px] text-ndfm-gray">{card.role}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center mt-10">
          <button
            onClick={() => window.location.href = '/testimonios'}
            className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.55)] font-sans font-bold text-[14px] px-8 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] transition-all duration-200"
          >
            Ver Directorio de Testimonios →
          </button>
        </div>
      </div>
    </section>
  );
}