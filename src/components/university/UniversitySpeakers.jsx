const SPEAKERS = [
  { name: "Ap. Danny Soria", role: "Director Académico", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/9313090ec_Image3.jpg" },
  { name: "Ap. Damaris Soria", role: "Co-Directora", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b9a4ff352_GrokImage2026-09-25at65941PM.png" },
  { name: "Ap. Rafael Mojica", role: "Mentor Invitado", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png" },
];

export default function UniversitySpeakers() {
  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#101435]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[520px] mb-14">
          <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Mentores</span>
          <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight">Quién te va a guiar</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SPEAKERS.map((s, i) => (
            <div key={i} className="group rounded-xl overflow-hidden hover:-translate-y-1.5 transition-all duration-300">
              <div className="overflow-hidden rounded-xl">
                <img src={s.image} alt={s.name} className="w-full aspect-square object-cover object-top group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-5 bg-white/[0.04] border border-white/[0.07] border-t-0 rounded-b-xl">
                <h3 className="font-sans font-bold text-white text-[20px] mb-1">{s.name}</h3>
                <p className="font-sans text-[#764DF0] text-[14px] font-semibold">{s.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}