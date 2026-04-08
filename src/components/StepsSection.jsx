import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const STEPS = [
  { num: "01", title: "Visita NDFM", desc: "Ven un domingo y conoce la familia. Sin compromisos.", href: "/onboarding" },
  { num: "02", title: "Clase de Nuevos", desc: "Conoce la visión y los valores de la iglesia.", href: "/onboarding" },
  { num: "03", title: "Casa de Vida", desc: "Únete a un grupo pequeño para crecer en comunidad.", href: "/casas-de-vida" },
  { num: "04", title: "Sirve", desc: "Descubre tus dones y úsalos para el reino de Dios.", href: "/voluntarios" },
];

export default function StepsSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-12">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TU CAMINO</span>
          <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Próximos Pasos</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {STEPS.map((s, i) => (
            <div key={s.num} onClick={() => { navigate(s.href); window.scrollTo({ top: 0 }); }} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 cursor-pointer hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="block font-serif font-black text-ndfm-gold/30 text-[36px] leading-none mb-4">{s.num}</span>
              <h3 className="font-serif font-bold text-white text-[17px] mb-2">{s.title}</h3>
              <p className="font-serif text-white/50 text-[13px] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}