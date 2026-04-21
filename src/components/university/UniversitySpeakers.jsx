const SPEAKERS = [
  { name: "Ap. Danny Soria", role: "Director Académico", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png", color: "bg-[#023E87]" },
  { name: "Ap. Damaris Soria", role: "Co-Directora", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f0bf29f12_IMG_9684.jpg", color: "bg-[#764DF0]" },
  { name: "Ap. Rafael Mojica", role: "Mentor Invitado", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png", color: "bg-green-600" },
];

export default function UniversitySpeakers() {
  return (
    <section className="py-20 lg:py-24 px-4 lg:px-6">
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-[520px] mb-12">
          <span className="text-[11px] font-bold tracking-[2px] uppercase text-[#023E87] mb-3 block">Mentores</span>
          <h2 className="text-[clamp(26px,4vw,44px)] font-extrabold text-[#14224A] leading-tight">Quién te va a guiar</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SPEAKERS.map((s, i) => (
            <div key={i} className="group bg-white border border-gray-200 rounded-xl overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <div className="overflow-hidden">
                <img src={s.image} alt={s.name} className="w-full aspect-square object-cover object-top group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-5">
                <h3 className="text-[18px] font-bold text-[#14224A] mb-1">{s.name}</h3>
                <span className={`inline-block text-[12px] font-semibold text-white ${s.color} px-2.5 py-0.5 rounded-full`}>{s.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}