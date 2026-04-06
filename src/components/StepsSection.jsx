import { useState, useEffect, useRef } from "react";

const steps = [
  {
    num: 1,
    icon: "🙏",
    title: "Habla con el Padre",
    body: "La oración es simplemente conversar con el Padre. No necesitas palabras perfectas — Él escucha tu corazón. Empieza hablándole hoy sobre tu día, tus miedos, y tus sueños.",
    cta: null,
    color: "from-[rgba(209,171,92,0.25)] to-[rgba(209,171,92,0.05)]",
  },
  {
    num: 2,
    icon: "👥",
    title: "Conéctate",
    body: "La fe crece en comunidad. Únete a un grupo pequeño o ven a uno de nuestros servicios. No tienes que hacer este camino solo/a.",
    cta: { label: "Ver Calendario", href: "/calendario" },
    color: "from-[rgba(209,171,92,0.2)] to-[rgba(209,171,92,0.03)]",
  },
  {
    num: 3,
    icon: "📖",
    title: "Lee la Biblia",
    body: "La Palabra del Padre es tu guía para cada día. Te recomendamos comenzar con el Evangelio de Juan. Pregúntanos sobre nuestros planes de lectura gratuitos.",
    cta: { label: "Plan de Lectura", href: "#pasos" },
    color: "from-[rgba(209,171,92,0.22)] to-[rgba(209,171,92,0.04)]",
  },
  {
    num: 4,
    icon: "💧",
    title: "Bautízate",
    body: "El bautismo es tu declaración pública de fe — un acto de obediencia que muestra al mundo que tu vida ha cambiado. ¡Es un paso de celebración!",
    cta: { label: "Registrarme", href: "#visita" },
    color: "from-[rgba(209,171,92,0.25)] to-[rgba(209,171,92,0.05)]",
  },
];

export default function StepsSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const scrollTo = (href) => {
    if (href.startsWith("/")) { window.location.href = href; return; }
    const el = document.querySelector(href);
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
  };

  return (
    <section id="pasos" ref={sectionRef} className="bg-ndfm-deeper py-24 px-6 lg:px-20 overflow-hidden">
      <div className="max-w-[1100px] mx-auto">
        <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TU CAMINO COMIENZA</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Cuatro Pasos Esenciales
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-4" />
          <p className="font-serif text-white/55 max-w-[500px] mx-auto text-[15px] leading-relaxed">
            Cada gran jornada comienza con un primer paso. Aquí te mostramos el camino.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-start">
          {/* Step selector */}
          <div className={`space-y-3 transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            {steps.map((step, i) => (
              <button
                key={i}
                onClick={() => setActiveStep(i)}
                className={`w-full flex items-center gap-5 p-5 rounded-2xl border text-left transition-all duration-300 ${
                  i === activeStep
                    ? "bg-gradient-to-r " + step.color + " border-[rgba(209,171,92,0.5)] shadow-[0_0_30px_rgba(209,171,92,0.12)]"
                    : "bg-white/[0.03] border-white/10 hover:border-[rgba(209,171,92,0.3)] hover:bg-white/5"
                }`}
              >
                {/* Number circle */}
                <div className={`w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-2xl transition-all duration-300 ${
                  i === activeStep
                    ? "bg-ndfm-gold shadow-gold"
                    : "bg-white/10"
                }`}>
                  {step.icon}
                </div>
                <div className="flex-1">
                  <span className={`block font-sans text-[10px] font-bold tracking-[2px] uppercase mb-0.5 transition-colors duration-300 ${i === activeStep ? "text-ndfm-gold" : "text-white/30"}`}>
                    PASO {step.num}
                  </span>
                  <span className="font-serif font-bold text-white text-[18px]">{step.title}</span>
                </div>
                {/* Active indicator */}
                <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-all duration-300 ${i === activeStep ? "bg-ndfm-gold scale-125" : "bg-white/20"}`} />
              </button>
            ))}
          </div>

          {/* Detail panel */}
          <div className={`transition-all duration-700 delay-300 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <div
              key={activeStep}
              className="bg-gradient-to-br from-ndfm-surface to-ndfm-charcoal border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
            >
              {/* Progress dots */}
              <div className="flex gap-2 mb-6">
                {steps.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 rounded-full transition-all duration-500 ${i === activeStep ? "bg-ndfm-gold flex-1" : "bg-white/15 w-6"}`}
                  />
                ))}
              </div>

              <div className="w-16 h-16 rounded-2xl bg-[rgba(209,171,92,0.15)] border border-[rgba(209,171,92,0.3)] flex items-center justify-center text-3xl mb-5">
                {steps[activeStep].icon}
              </div>

              <span className="block font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-2">
                PASO {steps[activeStep].num} DE 4
              </span>
              <h3 className="font-serif font-bold text-white text-[26px] mb-4">{steps[activeStep].title}</h3>
              <div className="w-8 h-0.5 bg-ndfm-gold mb-5" />
              <p className="font-serif text-white/65 text-[16px] leading-[1.85] mb-8">{steps[activeStep].body}</p>

              <div className="flex items-center gap-4 flex-wrap">
                {steps[activeStep].cta && (
                  <button
                    onClick={() => scrollTo(steps[activeStep].cta.href)}
                    className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
                  >
                    {steps[activeStep].cta.label}
                  </button>
                )}
                {activeStep < steps.length - 1 && (
                  <button
                    onClick={() => setActiveStep(activeStep + 1)}
                    className="font-sans text-[13px] font-semibold text-ndfm-gold/70 hover:text-ndfm-gold transition-colors flex items-center gap-1.5"
                  >
                    Siguiente paso <span>→</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <button className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200">
            Ir a Próximos Pasos Completo →
          </button>
        </div>
      </div>
    </section>
  );
}