const SPEAKERS = [
  { name: "Ap. Danny Soria", role: "Director Académico", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png", color: "bg-purple-600" },
  { name: "Ap. Damaris Soria", role: "Co-Directora", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f0bf29f12_IMG_9684.jpg", color: "bg-indigo-600" },
  { name: "Ap. Rafael Mojica", role: "Mentor Invitado", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png", color: "bg-emerald-600" },
];

export default function UniversitySpeakers() {
  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12">
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-[520px] mb-12">
          <span className="text-[10px] font-bold tracking-[3px] uppercase text-purple-400 mb-3 block">Mentores</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-black text-white leading-tight">Quién te va a guiar</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SPEAKERS.map((s, i) => (
            <div key={i} className="group bg-white/[0.03] border border-white/8 rounded-2xl overflow-hidden hover:-translate-y-1 hover:border-purple-500/25 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
              <div className="overflow-hidden">
                <img src={s.image} alt={s.name} className="w-full aspect-square object-cover object-top group-hover:scale-105 transition-transform duration-500 opacity-90" />
              </div>
              <div className="p-5">
                <h3 className="text-[18px] font-bold text-white mb-1">{s.name}</h3>
                <span className={`inline-block text-[11px] font-semibold text-white ${s.color} px-2.5 py-0.5 rounded-full`}>{s.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}