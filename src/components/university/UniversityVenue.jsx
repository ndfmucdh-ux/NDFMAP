import { MapPin, Wifi, Clock } from "lucide-react";

const ITEMS = [
  { icon: MapPin, title: "Grand Rapids, Michigan", desc: "1601 Arboretum Dr SE 304, Grand Rapids, MI 49546. Campus principal con aulas, capilla y espacios de mentoría." },
  { icon: Wifi, title: "100% Online", desc: "Acceso completo desde cualquier lugar del mundo vía Moodle 4.5." },
  { icon: Clock, title: "Horarios Flexibles", desc: "Sesiones semanales + material on-demand (Disponible 24/7)." },
];

export default function UniversityVenue() {
  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#101435]">
      <div className="max-w-[1200px] mx-auto text-center">
        <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Campus</span>
        <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight mb-14">Dónde Estudiar</h2>
        <div className="grid md:grid-cols-3 gap-10 max-w-[900px] mx-auto">
          {ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="flex flex-col items-center text-center gap-4">
                <Icon size={56} className="text-[#764DF0]" strokeWidth={1.5} />
                <h4 className="font-sans font-bold text-white text-[18px]">{item.title}</h4>
                <p className="font-sans text-white/65 text-[15px] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}