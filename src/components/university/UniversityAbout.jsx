import { CheckCircle } from "lucide-react";

const PILLARS = [
  "Programas modulares: Identidad, Fundamento de Reino, Discipulado, Liderazgo.",
  "Mentoría personalizada y práctica ministerial con apóstoles y pastores.",
  "Formato flexible: presencial semanal, híbrido y on-demand 24/7.",
];

export default function UniversityAbout() {
  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12">
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div>
          <span className="text-[10px] font-bold tracking-[3px] uppercase text-purple-400 mb-3 block">Quiénes Somos</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-black text-white leading-tight mb-5">
            Dimensiones: Universidad para la vida y el ministerio
          </h2>
          <p className="text-[15px] text-white/50 leading-relaxed mb-8">
            Nuestra misión es desarrollar el carácter de Cristo en cada estudiante y equiparlo con herramientas bíblicas y prácticas para liderar Casas de Vida, servir en su iglesia local y discipular a otros.
          </p>
          <ul className="space-y-3">
            {PILLARS.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-[14px] text-white/60">
                <CheckCircle size={16} className="text-purple-400 shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4">
          <div className="relative rounded-2xl overflow-hidden border border-purple-500/15">
            <img src="https://ucdhuniversity.org/images/s55.png" alt="Clases y comunidad" className="w-full h-[260px] object-cover" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0D0B1A]/90 to-transparent p-5">
              <span className="text-[11px] font-bold text-purple-300 uppercase tracking-[2px]">Rutas de Formación</span>
            </div>
          </div>
          <div className="relative rounded-2xl overflow-hidden border border-purple-500/15">
            <img src="https://ucdhuniversity.org/images/s56.png" alt="Mentorías" className="w-full h-[180px] object-cover" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0D0B1A]/90 to-transparent p-5">
              <span className="text-[11px] font-bold text-purple-300 uppercase tracking-[2px]">Módulos Clave</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}