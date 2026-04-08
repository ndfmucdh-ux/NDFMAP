import { useRef, useEffect, useState } from "react";
import { Heart } from "lucide-react";

export default function GivingSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="generosidad" ref={ref} className="py-24 px-6 lg:px-20 bg-ndfm-deeper">
      <div className={`max-w-[700px] mx-auto text-center transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        <div className="w-14 h-14 rounded-full bg-ndfm-gold/15 flex items-center justify-center mx-auto mb-6">
          <Heart size={24} className="text-ndfm-gold" />
        </div>
        <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">GENEROSIDAD</span>
        <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(28px,4vw,44px)" }}>Da con Propósito</h2>
        <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
        <p className="font-serif text-white/60 text-[16px] leading-[1.9] mb-10">
          Tu ofrenda es una semilla que transforma vidas, comunidades y naciones. Cada dólar que siembras en NDFM es un paso de fe hacia el propósito de Dios.
        </p>
        <a
          href="https://www.paypal.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-10 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          <Heart size={16} /> Dar Ahora
        </a>
        <p className="font-sans text-[11px] text-white/25 mt-4">Transacción segura · También puedes dar en persona</p>
      </div>
    </section>
  );
}