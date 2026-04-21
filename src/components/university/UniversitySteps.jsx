const STEPS = [
  { num: "1", title: "Regístrate", desc: "Crea tu cuenta gratuita en nuestra plataforma Moodle en menos de 2 minutos." },
  { num: "2", title: "Elige tu curso", desc: "Explora nuestro catálogo de 6 cursos y selecciona el que se ajuste a tu etapa." },
  { num: "3", title: "Aprende", desc: "Accede a lecciones en video, material descargable y sesiones en vivo con mentores." },
  { num: "4", title: "Certifícate", desc: "Completa el módulo y recibe tu certificado digital de Universidad: Dimensiones." },
];

export default function UniversitySteps() {
  return (
    <section className="py-20 lg:py-24 px-4 lg:px-6">
      <div className="max-w-[1280px] mx-auto">
        <div className="text-center mb-14">
          <span className="text-[11px] font-bold tracking-[2px] uppercase text-[#023E87] mb-3 block">Cómo Funciona</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-extrabold text-[#14224A] leading-tight">Comienza en 4 pasos</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-7 left-[60px] right-[60px] h-0.5 bg-gradient-to-r from-[#e8f0fb] via-[#f0ebff] to-[#e8f0fb]" />
          
          {STEPS.map((step, i) => (
            <div key={i} className="text-center relative">
              <div className="w-14 h-14 rounded-full bg-white border-2 border-[#023E87] flex items-center justify-center text-[20px] font-extrabold text-[#023E87] mx-auto mb-4 relative z-10">
                {step.num}
              </div>
              <h4 className="text-[15px] font-bold text-[#14224A] mb-2">{step.title}</h4>
              <p className="text-[13px] text-gray-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}