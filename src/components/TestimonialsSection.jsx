import { useRef, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function TestimonialsSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [testimonios, setTestimonios] = useState([]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.Testimonio.filter({ aprobado: true }, "-created_date", 20).then(data => {
      if (data.length > 0) setTestimonios(data);
      else {
        setTestimonios([
          { nombre: "María G.", texto: "NDFM cambió mi vida. Encontré familia, propósito y al Padre aquí. Nunca más seré el mismo.", categoria: "Restauración" },
          { nombre: "Carlos R.", texto: "Las Casas de Vida me enseñaron lo que es la comunidad real. Son familia de verdad.", categoria: "Comunidad" },
          { nombre: "Ana L.", texto: "Vine buscando respuestas y encontré al Padre que siempre estuvo ahí. NDFM fue el lugar.", categoria: "Identidad" },
          { nombre: "Javier M.", texto: "Servir en el equipo de alabanza ha sido la mayor bendición. El Padre es fiel.", categoria: "Servicio" }
        ]);
      }
    }).catch(() => {});
  }, []);

  return (
    <section ref={ref} className="py-20 bg-ndfm-dark overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-20">
        <div className="text-center mb-12">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TESTIMONIOS</span>
          <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Lo que El Padre Está Manifestando</h2>
        </div>
      </div>

      <div className={`relative w-full flex overflow-hidden group ${visible ? "opacity-100" : "opacity-0"} transition-opacity duration-1000`}
           onMouseEnter={() => setPaused(true)}
           onMouseLeave={() => setPaused(false)}>
        
        {/* Infinite Slider */}
        <div className="flex gap-6 whitespace-nowrap py-4 px-6 animate-[scrollX_30s_linear_infinite]" style={{ animationPlayState: paused ? 'paused' : 'running' }}>
          {[...testimonios, ...testimonios, ...testimonios].map((t, i) => (
            <div key={i} className="inline-block whitespace-normal w-[300px] md:w-[400px] shrink-0 bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-7 hover:border-[rgba(209,171,92,0.4)] transition-colors">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => <Star key={j} size={12} className="text-ndfm-gold fill-ndfm-gold" />)}
              </div>
              <p className="font-serif text-white/75 text-[15px] leading-relaxed mb-5 italic line-clamp-4">"{t.texto}"</p>
              <div>
                <p className="font-sans font-bold text-ndfm-gold text-[13px]">{t.nombre}</p>
                <p className="font-sans text-white/35 text-[11px] uppercase tracking-wider mt-0.5">{t.categoria}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scrollX {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-300px * ${testimonios.length} - 24px * ${testimonios.length})); }
        }
        @media (min-width: 768px) {
          @keyframes scrollX {
            0% { transform: translateX(0); }
            100% { transform: translateX(calc(-400px * ${testimonios.length} - 24px * ${testimonios.length})); }
          }
        }
      `}} />
    </section>
  );
}