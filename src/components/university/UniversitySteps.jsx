const STEPS = [
  { num: "1", title: "Regístrate", desc: "Crea tu cuenta gratuita en nuestra plataforma Moodle en menos de 2 minutos." },
  { num: "2", title: "Elige tu curso", desc: "Explora nuestro catálogo de 6 cursos y selecciona el que se ajuste a tu etapa." },
  { num: "3", title: "Aprende", desc: "Accede a lecciones en video, material descargable y sesiones en vivo con mentores." },
  { num: "4", title: "Certifícate", desc: "Completa el módulo y recibe tu certificado digital de Universidad: Dimensiones." },
];

export default function UniversitySteps() {
  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12">
      <div className="max-w-[1280px] mx-auto">
        <div className="text-center mb-14">
          <span className="text-[10px] font-bold tracking-[3px] uppercase text-purple-400 mb-3 block">Cómo Funciona</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-black text-white leading-tight">Comienza en 4 pasos</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-7 left-[60px] right-[60px] h-0.5 bg-gradient-to-r from-purple-500/20 via-purple-500/40 to-purple-500/20" />
          
          {STEPS.map((step, i) => (
            <div key={i} className="text-center relative">
              <div className="w-14 h-14 rounded-full bg-purple-600/20 border-2 border-purple-500/40 flex items-center justify-center text-[20px] font-extrabold text-purple-300 mx-auto mb-4 relative z-10">
                {step.num}
              </div>
              <h4 className="text-[15px] font-bold text-white mb-2">{step.title}</h4>
              <p className="text-[13px] text-white/40 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}