import { useRef, useEffect, useState } from "react";

const PILLARS = [
  { num: "01", title: "Fe", desc: "Creemos en el Dios de lo imposible. Nuestra fe es activa, viva y transformadora." },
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
    <section ref={ref} className="py-12 lg:py-16 px-6 lg:px-20 bg-ndfm-dark flex items-center">
      <div className="max-w-[1200px] mx-auto w-full">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch py-10 lg:py-0">
          <div className={`flex flex-col justify-center transition-all duration-700 ${visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">QUIÉNES SOMOS</span>
            <h2 className="font-serif font-black text-white mb-6" style={{ fontSize: "clamp(32px,5vw,52px)", lineHeight: 1.08 }}>
              Una iglesia que<br /><em className="text-ndfm-gold not-italic">discipula naciones</em>
            </h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
            <p className="font-serif text-white/65 text-[16px] leading-[1.9] mb-8">
              Nación de Fe Michigan es una iglesia hispana en el corazón de Michigan, comprometida con revelar el corazón del Padre a cada generación. Somos parte de la Red Apostólica Nacion de Fe y también fundadores de la red Apostólica UCDH.
            </p>
            <blockquote className="border-l-2 border-ndfm-gold pl-6 font-serif italic text-white/55 text-[15px] leading-relaxed">
              "Porque somos hechura suya, creados en Cristo Jesús para buenas obras."<br />
              <span className="font-sans not-italic text-ndfm-gold/70 text-[11px] font-bold tracking-wider">— EFESIOS 2:10</span>
            </blockquote>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 content-center lg:mt-0 mt-8 lg:pb-0 pb-8">
            {PILLARS.map((p, i) => (
              <div key={p.num} className={`identity-card flex flex-col justify-center bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.4)] hover:-translate-y-1 transition-all duration-300 ${visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6"}`} style={{ transitionDelay: `${i * 100 + 200}ms` }}>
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