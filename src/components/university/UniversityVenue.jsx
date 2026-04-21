import { MapPin, Wifi, Clock } from "lucide-react";

const ITEMS = [
  { icon: MapPin, title: "Grandville, Michigan", desc: "Campus principal con aulas, capilla y espacios de mentoría.", color: "bg-purple-600/20 text-purple-400" },
  { icon: Wifi, title: "100% Online", desc: "Acceso completo desde cualquier lugar del mundo vía Moodle 4.5.", color: "bg-indigo-600/20 text-indigo-400" },
  { icon: Clock, title: "Horarios Flexibles", desc: "Sesiones semanales + material on-demand disponible 24/7.", color: "bg-emerald-600/20 text-emerald-400" },
];

export default function UniversityVenue() {
  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12">
      <div className="max-w-[1280px] mx-auto">
        <div className="text-center mb-14">
          <span className="text-[10px] font-bold tracking-[3px] uppercase text-purple-400 mb-3 block">Campus</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-black text-white leading-tight">Dónde Estudiar</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5 max-w-[960px] mx-auto">
          {ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="bg-white/[0.03] border border-white/8 rounded-2xl p-7 text-center hover:-translate-y-1 hover:border-purple-500/25 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
                <div className={`w-14 h-14 rounded-xl ${item.color} flex items-center justify-center mx-auto mb-5`}>
                  <Icon size={26} />
                </div>
                <h4 className="text-[16px] font-bold text-white mb-2">{item.title}</h4>
                <p className="text-[14px] text-white/40 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}