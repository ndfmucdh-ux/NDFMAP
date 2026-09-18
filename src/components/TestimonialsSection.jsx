import { useRef, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { base44 } from "@/api/base44Client";

const MOCK_TESTIMONIALS = [
  { nombre: "María G.", texto: "NDFM cambió mi vida. Encontré familia, propósito y al Padre aquí. Nunca más seré el mismo.", categoria: "Restauración" },
  { nombre: "Carlos R.", texto: "Las Casas de Vida me enseñaron lo que es la comunidad real. Son familia de verdad.", categoria: "Comunidad" },
  { nombre: "Ana L.", texto: "Vine buscando respuestas y encontré al Padre que siempre estuvo ahí. NDFM fue el lugar.", categoria: "Identidad" },
  { nombre: "Javier M.", texto: "Servir en el equipo de alabanza ha sido la mayor bendición. El Padre es fiel.", categoria: "Servicio" },
  { nombre: "Patricia S.", texto: "Mis hijos aman SuperKids. Ver cómo crecen en fe no tiene precio. Gracias NDFM.", categoria: "Familia" },
  { nombre: "Miguel T.", texto: "Después de años alejado del Padre, llegué a NDFM y encontré gracia. Hoy soy un hombre nuevo.", categoria: "Restauración" },
];

export default function TestimonialsSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [testimonios, setTestimonios] = useState(MOCK_TESTIMONIALS);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.Testimonio.filter({ aprobado: true }, "-created_date", 20).then(data => {
      if (data.length > 0) setTestimonios(data);
    }).catch(() => {});
  }, []);

  const count = testimonios.length;
  const mobileShift = count * (220 + 12);
  const desktopShift = count * (280 + 16);

  return (
    <section ref={ref} className="py-8 lg:py-16 bg-ndfm-dark overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-20">
        <div className="text-center mb-6 lg:mb-10">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-2">TESTIMONIOS</span>
          <h2 className="font-serif font-bold text-white text-[24px] lg:text-[36px]">Lo que El Padre Está Manifestando</h2>
        </div>
      </div>

      <div
        className={`relative w-full overflow-hidden ${visible ? "opacity-100" : "opacity-0"} transition-opacity duration-1000`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div
          className="flex gap-3 md:gap-4 py-2 px-4 testimonials-track"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {[...testimonios, ...testimonios, ...testimonios].map((t, i) => (
            <div
              key={i}
              className="w-[220px] md:w-[280px] shrink-0 bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-4 md:p-5 hover:border-[rgba(209,171,92,0.4)] transition-colors"
            >
              <div className="flex gap-0.5 mb-2">
                {[...Array(5)].map((_, j) => <Star key={j} size={10} className="text-ndfm-gold fill-ndfm-gold" />)}
              </div>
              <p className="font-serif text-white/75 text-[13px] leading-relaxed mb-3 italic line-clamp-3">"{t.texto}"</p>
              <div>
                <p className="font-sans font-bold text-ndfm-gold text-[12px]">{t.nombre}</p>
                <p className="font-sans text-white/35 text-[9px] uppercase tracking-wider mt-0.5">{t.categoria}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scrollTestimonials {
          0% { transform: translateX(0); }
          100% { transform: translateX(-${mobileShift}px); }
        }
        @keyframes scrollTestimonialsDesktop {
          0% { transform: translateX(0); }
          100% { transform: translateX(-${desktopShift}px); }
        }
        .testimonials-track {
          animation: scrollTestimonials 25s linear infinite;
        }
        @media (min-width: 768px) {
          .testimonials-track {
            animation: scrollTestimonialsDesktop 35s linear infinite;
          }
        }
      ` }} />
    </section>
  );
}