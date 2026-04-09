import { useRef, useEffect, useState } from "react";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  { name: "María G.", text: "NDFM cambió mi vida. Encontré familia, propósito y al Padre aquí. Nunca más seré el mismo.", role: "Miembro desde 2023" },
  { name: "Carlos R.", text: "Las Casas de Vida me enseñaron lo que es la comunidad real. Son familia de verdad.", role: "Líder de Casa de Vida" },
  { name: "Ana L.", text: "Vine buscando respuestas y encontré al Padre que siempre estuvo ahí. NDFM fue el lugar.", role: "Miembro desde 2024" },
];

export default function TestimonialsSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-dark">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-12">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TESTIMONIOS</span>
          <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Lo que El Padre Está Haciendo</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div key={t.name} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-7 transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => <Star key={j} size={12} className="text-ndfm-gold fill-ndfm-gold" />)}
              </div>
              <p className="font-serif text-white/75 text-[15px] leading-relaxed mb-5 italic">"{t.text}"</p>
              <div>
                <p className="font-sans font-bold text-ndfm-gold text-[13px]">{t.name}</p>
                <p className="font-sans text-white/35 text-[11px]">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}