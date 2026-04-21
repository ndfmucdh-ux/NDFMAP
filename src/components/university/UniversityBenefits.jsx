const BENEFITS = [
  {
    title: "Fundamentos Bíblicos",
    desc: "Fundamentos básicos, identidad en Cristo y hábitos espirituales aplicables a la vida diaria.",
    image: "https://ucdhuniversity.org/images/fundamentos.png",
  },
  {
    title: "Liderazgo Transformador",
    desc: "Desarrolla competencias de liderazgo centrado en servicio y carácter de Cristo.",
    image: "https://ucdhuniversity.org/images/lideres.png",
  },
  {
    title: "Comunidad y Mentoría",
    desc: "Camina acompañado por mentores que han recorrido el camino y te guiarán en cada etapa.",
    image: "https://ucdhuniversity.org/images/s55.png",
  },
];

export default function UniversityBenefits() {
  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#101435]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[520px] mb-14">
          <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Beneficios</span>
          <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight mb-3">Qué vas a ganar</h2>
          <p className="font-sans text-white/75 text-[16px] leading-relaxed">
            Formación bíblica sólida, carácter probado y herramientas prácticas para liderar y servir.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {BENEFITS.map((b, i) => (
            <div key={i} className="group rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.07] hover:border-[#764DF0] hover:-translate-y-1.5 transition-all duration-300">
              <div className="overflow-hidden">
                <img src={b.image} alt={b.title} className="w-full h-[220px] object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6">
                <h4 className="font-sans font-bold text-white text-[18px] mb-2">{b.title}</h4>
                <p className="font-sans text-white/65 text-[15px] leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}