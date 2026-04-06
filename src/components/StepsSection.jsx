import { useState } from "react";
import { ChevronDown } from "lucide-react";

const steps = [
  {
    num: "PASO 1",
    icon: "🙏",
    title: "Habla con el Padre",
    body: "La oración es simplemente conversar con el Padre. No necesitas palabras perfectas — Él escucha tu corazón. Empieza hablándole hoy sobre tu día, tus miedos, y tus sueños.",
    cta: null,
  },
  {
    num: "PASO 2",
    icon: "👥",
    title: "Conéctate",
    body: "La fe crece en comunidad. Únete a un grupo pequeño o ven a uno de nuestros servicios. No tienes que hacer este camino solo/a.",
    cta: { label: "Ver Calendario", href: "#eventos" },
  },
  {
    num: "PASO 3",
    icon: "📖",
    title: "Lee la Biblia",
    body: "La Palabra del Padre es tu guía para cada día. Te recomendamos comenzar con el Evangelio de Juan. Pregúntanos sobre nuestros planes de lectura gratuitos.",
    cta: { label: "Plan de Lectura", href: "#pasos" },
  },
  {
    num: "PASO 4",
    icon: "💧",
    title: "Bautízate",
    body: "El bautismo es tu declaración pública de fe — un acto de obediencia que muestra al mundo que tu vida ha cambiado. ¡Es un paso de celebración!",
    cta: { label: "Registrarme", href: "#visita" },
  },
];

export default function StepsSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const scrollTo = (href) => {
    const el = document.querySelector(href);
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
  };

  return (
    <section id="pasos" className="bg-ndfm-cream py-20 px-6 lg:px-20">
      <div className="max-w-[800px] mx-auto">
        <div className="text-center mb-14">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TU CAMINO COMIENZA</span>
          <h2 className="font-serif font-bold text-ndfm-dark mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Cuatro Pasos Esenciales
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        <div className="space-y-3 mb-10">
          {steps.map((step, i) => (
            <div
              key={i}
              className={`bg-white rounded-2xl overflow-hidden shadow-sm transition-all duration-200 ${i === openIndex ? "shadow-md ring-1 ring-[rgba(209,171,92,0.3)]" : "hover:shadow-md"}`}
            >
              <button
                onClick={() => setOpenIndex(i === openIndex ? -1 : i)}
                className="w-full flex items-center gap-4 p-5 text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-ndfm-dark flex items-center justify-center text-xl flex-shrink-0">
                  {step.icon}
                </div>
                <div className="flex-1">
                  <span className="block font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-0.5">{step.num}</span>
                  <span className="font-serif font-bold text-ndfm-dark text-[18px]">{step.title}</span>
                </div>
                <ChevronDown
                  size={18}
                  className={`text-ndfm-gray flex-shrink-0 transition-transform duration-350 ${i === openIndex ? "rotate-180" : ""}`}
                />
              </button>

              <div
                className="overflow-hidden transition-all duration-400"
                style={{ maxHeight: i === openIndex ? "300px" : "0px" }}
              >
                <div className="px-5 pb-6 border-t border-[rgba(224,214,194,0.6)] pt-4">
                  <p className="font-serif text-ndfm-gray text-[15px] leading-[1.8] mb-4">{step.body}</p>
                  {step.cta && (
                    <button
                      onClick={() => scrollTo(step.cta.href)}
                      className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
                    >
                      {step.cta.label}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200">
            Ir a Próximos Pasos Completo →
          </button>
        </div>
      </div>
    </section>
  );
}