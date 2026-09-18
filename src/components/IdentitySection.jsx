import { useRef, useEffect, useState } from "react";

const PILLARS = [
  { num: "01", title: "Fe", desc: "Creemos en el el Padre de lo imposible. Nuestra fe es activa, viva y transformadora." },
  { num: "02", title: "Discipulado", desc: "Formamos hijos e hijas del Padre que discipulan a otros con la misma pasión." },
  { num: "03", title: "Comunidad", desc: "Somos familia. La iglesia no es un evento, es una red de relaciones reales." },
  { num: "04", title: "Propósito", desc: "Cada miembro tiene un llamado único. Aquí descubrirás el tuyo y lo vivirás." },
];

export default function IdentitySection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.08 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="no-pad-bottom pt-0 pb-0 lg:pt-16 lg:pb-0 px-0 lg:px-20 bg-ndfm-dark overflow-hidden">
      <div className="max-w-[1200px] mx-auto w-full">
        {/* Hero Image Header for Quiénes Somos */}
        <div className="relative h-[200px] md:h-[280px] lg:h-[320px] overflow-hidden lg:rounded-t-[2rem]">
          <img src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80" alt="Iglesia Nación de Fe" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/60 via-ndfm-dark/30 to-ndfm-dark" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2 rounded-full backdrop-blur-md mb-4">
                QUIÉNES SOMOS
              </span>
              <h2 className="font-serif font-black text-white text-[32px] md:text-[44px] leading-tight drop-shadow-2xl">
                Una iglesia que <em className="text-ndfm-gold not-italic">discipula naciones</em>
              </h2>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-12 items-center lg:items-stretch px-6 pt-8 lg:pt-12">
          <div className={`flex flex-col justify-center items-center text-center lg:items-start lg:text-left transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
            <p className="font-serif text-white/65 text-[16px] leading-[1.9] mb-8 max-w-[600px] mx-auto lg:mx-0">
              Nación de Fe Michigan es una iglesia hispana en el corazón de Michigan, comprometida con revelar el corazón del Padre a cada generación. Somos parte de la Red Apostólica Nacion de Fe y también fundadores de la red Apostólica UCDH.
            </p>
            <blockquote className="border-l-2 border-ndfm-gold pl-6 font-serif italic text-white/55 text-[15px] leading-relaxed text-left max-w-[600px] mx-auto lg:mx-0">
              "Porque somos hechura suya, creados en Cristo Jesús para buenas obras."<br />
              <span className="font-sans not-italic text-ndfm-gold/70 text-[11px] font-bold tracking-wider">— EFESIOS 2:10</span>
            </blockquote>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {PILLARS.map((p, i) => (
              <div key={p.num} className={`identity-card flex flex-col justify-center bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.4)] hover:-translate-y-1 transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`} style={{ transitionDelay: `${i * 100 + 200}ms` }}>
                <span className="block font-serif font-black text-ndfm-gold/30 text-[28px] leading-none mb-3">{p.num}</span>
                <h3 className="font-serif font-bold text-white text-[17px] mb-2">{p.title}</h3>
                <p className="font-serif text-white/50 text-[13px] leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}