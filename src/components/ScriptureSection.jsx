import { useState, useEffect, useRef } from "react";

const scriptures = [
  {
    text: "Mas el Padre muestra su amor para con nosotros, en que siendo aún pecadores, Cristo murió por nosotros.",
    ref: "Romanos 5:8",
  },
  {
    text: "Porque también Cristo padeció una sola vez por los pecados, el justo por los injustos, para llevarnos al Padre.",
    ref: "1 Pedro 3:18",
  },
  {
    text: "Porque el Hijo del Hombre vino a buscar y a salvar lo que se había perdido.",
    ref: "Lucas 19:10",
  },
  {
    text: "Mas a todos los que le recibieron, a los que creen en su nombre, les dio potestad de ser hechos hijos del Padre.",
    ref: "Juan 1:12",
  },
];

export default function ScriptureSection() {
  const [current, setCurrent] = useState(0);
  const [isVisible, setIsVisible] = useState([]);
  const sectionRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % scriptures.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(scriptures.map((_, i) => i));
          }
        });
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bg-[#1A1714] py-20 px-6 lg:px-20">
      <div className="max-w-[1000px] mx-auto">
        <div className="text-center mb-14">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">VERSÍCULOS</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Su Palabra Sobre Ti
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        {/* Desktop: stacked */}
        <div className="hidden lg:block space-y-16">
          {scriptures.map((s, i) => (
            <div
              key={i}
              className={`max-w-[840px] mx-auto text-center pb-16 border-b border-[rgba(209,171,92,0.1)] last:border-0 last:pb-0 transition-all duration-700 ${
                isVisible.includes(i)
                  ? "opacity-100 translate-y-0 scale-100"
                  : i % 2 === 0 ? "opacity-0 translate-y-10 scale-95" : "opacity-0 -translate-y-10 scale-95"
              }`}
              style={{ transitionDelay: `${i * 0.2}s` }}
            >
              <span className="block font-serif font-black text-ndfm-gold mb-6" style={{ fontSize: "72px", lineHeight: 0.5 }}>"</span>
              <blockquote className="font-serif italic text-white/88 leading-[1.72] mb-7" style={{ fontSize: "clamp(20px,2.8vw,30px)" }}>
                {s.text}
              </blockquote>
              <div className="flex items-center justify-center gap-3">
                <span className="block w-6 h-px bg-ndfm-gold" />
                <cite className="font-sans text-[12px] font-bold tracking-[1.5px] uppercase text-ndfm-gold not-italic">{s.ref}</cite>
                <span className="block w-6 h-px bg-ndfm-gold" />
              </div>
            </div>
          ))}
        </div>

        {/* Mobile: carousel */}
        <div className="lg:hidden">
          <div className="text-center pb-12 border-b border-[rgba(209,171,92,0.1)]">
            <span className="block font-serif font-black text-ndfm-gold mb-6" style={{ fontSize: "60px", lineHeight: 0.5 }}>"</span>
            <blockquote className="font-serif italic text-white/88 leading-[1.72] mb-7 text-[20px]">
              {scriptures[current].text}
            </blockquote>
            <div className="flex items-center justify-center gap-3 mb-6">
              <span className="block w-6 h-px bg-ndfm-gold" />
              <cite className="font-sans text-[12px] font-bold tracking-[1.5px] uppercase text-ndfm-gold not-italic">{scriptures[current].ref}</cite>
              <span className="block w-6 h-px bg-ndfm-gold" />
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-6">
            {scriptures.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${i === current ? "bg-ndfm-gold w-5" : "bg-white/25"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}