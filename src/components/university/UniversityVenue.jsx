import { MapPin, Wifi, Clock } from "lucide-react";

const ITEMS = [
  { icon: MapPin, title: "Grandville, Michigan", desc: "Campus principal con aulas, capilla y espacios de mentoría.", color: "bg-[#e8f0fb] text-[#023E87]" },
  { icon: Wifi, title: "100% Online", desc: "Acceso completo desde cualquier lugar del mundo vía Moodle 4.5.", color: "bg-[#f0ebff] text-[#764DF0]" },
  { icon: Clock, title: "Horarios Flexibles", desc: "Sesiones semanales + material on-demand disponible 24/7.", color: "bg-green-50 text-green-600" },
];

export default function UniversityVenue() {
  return (
    <section className="py-20 lg:py-24 px-4 lg:px-6">
      <div className="max-w-[1280px] mx-auto">
        <div className="text-center mb-14">
          <span className="text-[11px] font-bold tracking-[2px] uppercase text-[#023E87] mb-3 block">Campus</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-extrabold text-[#14224A] leading-tight">Dónde Estudiar</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5 max-w-[960px] mx-auto">
          {ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-7 text-center hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <div className={`w-14 h-14 rounded-xl ${item.color} flex items-center justify-center mx-auto mb-5`}>
                  <Icon size={26} />
                </div>
                <h4 className="text-[16px] font-bold text-[#14224A] mb-2">{item.title}</h4>
                <p className="text-[14px] text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}