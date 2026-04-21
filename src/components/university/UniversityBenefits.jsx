import { BookOpen, Users, Award } from "lucide-react";

const BENEFITS = [
  {
    icon: BookOpen,
    title: "Fundamentos Bíblicos",
    desc: "Fundamentos sólidos, identidad en Cristo y hábitos espirituales aplicables a la vida diaria.",
    image: "https://ucdhuniversity.org/images/fundamentos.png",
    color: "bg-[#e8f0fb] text-[#023E87]",
  },
  {
    icon: Award,
    title: "Liderazgo Transformador",
    desc: "Desarrolla competencias de liderazgo centrado en servicio y carácter de Cristo.",
    image: "https://ucdhuniversity.org/images/lideres.png",
    color: "bg-[#f0ebff] text-[#764DF0]",
  },
  {
    icon: Users,
    title: "Comunidad y Mentoría",
    desc: "Camina acompañado por mentores que han recorrido el camino y te guiarán en cada etapa.",
    image: "https://ucdhuniversity.org/images/s55.png",
    color: "bg-green-50 text-green-600",
  },
];

export default function UniversityBenefits() {
  return (
    <section className="py-20 lg:py-24 px-4 lg:px-6 bg-gray-50">
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-[520px] mb-12">
          <span className="text-[11px] font-bold tracking-[2px] uppercase text-[#023E87] mb-3 block">Beneficios</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-extrabold text-[#14224A] leading-tight mb-3">Qué vas a ganar</h2>
          <p className="text-[16px] text-gray-500 leading-relaxed">
            Formación bíblica sólida, carácter probado y herramientas prácticas para liderar y servir.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENEFITS.map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="group bg-white border border-gray-200 rounded-xl overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-200 cursor-default">
                <div className="overflow-hidden">
                  <img src={b.image} alt={b.title} className="w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-6">
                  <div className={`w-10 h-10 rounded-lg ${b.color} flex items-center justify-center mb-4`}>
                    <Icon size={20} />
                  </div>
                  <h4 className="text-[17px] font-bold text-[#14224A] mb-2">{b.title}</h4>
                  <p className="text-[14px] text-gray-500 leading-relaxed">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}