import { BookOpen, Users, Award } from "lucide-react";

const BENEFITS = [
  {
    icon: BookOpen,
    title: "Fundamentos Bíblicos",
    desc: "Fundamentos sólidos, identidad en Cristo y hábitos espirituales aplicables a la vida diaria.",
    image: "https://ucdhuniversity.org/images/fundamentos.png",
    color: "bg-purple-600/20 text-purple-400",
  },
  {
    icon: Award,
    title: "Liderazgo Transformador",
    desc: "Desarrolla competencias de liderazgo centrado en servicio y carácter de Cristo.",
    image: "https://ucdhuniversity.org/images/lideres.png",
    color: "bg-indigo-600/20 text-indigo-400",
  },
  {
    icon: Users,
    title: "Comunidad y Mentoría",
    desc: "Camina acompañado por mentores que han recorrido el camino y te guiarán en cada etapa.",
    image: "https://ucdhuniversity.org/images/s55.png",
    color: "bg-emerald-600/20 text-emerald-400",
  },
];

export default function UniversityBenefits() {
  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12 bg-[#0A0818]">
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-[520px] mb-12">
          <span className="text-[10px] font-bold tracking-[3px] uppercase text-purple-400 mb-3 block">Beneficios</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-black text-white leading-tight mb-3">Qué vas a ganar</h2>
          <p className="text-[15px] text-white/45 leading-relaxed">
            Formación bíblica sólida, carácter probado y herramientas prácticas para liderar y servir.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENEFITS.map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="group bg-white/[0.03] border border-white/8 rounded-2xl overflow-hidden hover:-translate-y-1 hover:border-purple-500/25 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 cursor-default">
                <div className="overflow-hidden">
                  <img src={b.image} alt={b.title} className="w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-500 opacity-80" />
                </div>
                <div className="p-6">
                  <div className={`w-10 h-10 rounded-xl ${b.color} flex items-center justify-center mb-4`}>
                    <Icon size={20} />
                  </div>
                  <h4 className="text-[17px] font-bold text-white mb-2">{b.title}</h4>
                  <p className="text-[14px] text-white/45 leading-relaxed">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}