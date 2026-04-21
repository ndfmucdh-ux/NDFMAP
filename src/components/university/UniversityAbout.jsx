export default function UniversityAbout() {
  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#101435]">
      <div className="max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        <div>
          <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Quiénes Somos</span>
          <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight mb-5">Dimensiones: Universidad para la vida y el ministerio</h2>
          <p className="font-sans text-white/75 text-[16px] leading-relaxed mb-6">
            Nuestra misión es desarrollar el carácter de Cristo en cada estudiante y equiparlo con herramientas bíblicas y prácticas para liderar Casas de Vida, servir en su iglesia local y discipular a otros.
          </p>
          <ul className="space-y-3">
            {[
              "Programas modulares: Identidad, Fundamento de Reino, Discipulado, Liderazgo.",
              "Mentoría personalizada y práctica ministerial.",
              "Formato flexible: semanal, híbrido y on‑demand."
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 font-sans text-white/75 text-[15px]">
                <span className="text-[#764DF0] text-[10px] mt-1.5">✦</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <div className="relative rounded-xl overflow-hidden">
            <img src="https://ucdhuniversity.org/images/s55.png" alt="Clases y comunidad" className="w-full h-[260px] object-cover" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#101435]/90 to-transparent p-4">
              <span className="font-sans text-[12px] font-bold text-white uppercase tracking-[2px]">Rutas de Formación</span>
            </div>
          </div>
          <div className="relative rounded-xl overflow-hidden">
            <img src="https://ucdhuniversity.org/images/s56.png" alt="Mentorías" className="w-full h-[180px] object-cover" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#101435]/90 to-transparent p-4">
              <span className="font-sans text-[12px] font-bold text-white uppercase tracking-[2px]">Módulos Clave</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}