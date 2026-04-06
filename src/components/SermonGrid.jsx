import { useScrollReveal } from "../hooks/useScrollReveal";

const sermons = [
  {
    id: 1,
    title: "El Poder de la Resurrección",
    series: "Semana Santa 2026",
    speaker: "Pastor Luis Rodríguez",
    duration: "42 min",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&q=80",
    featured: true,
  },
  {
    id: 2,
    title: "Fe que Mueve Montañas",
    series: "Serie: Fe Viva",
    speaker: "Pastor Carlos Méndez",
    duration: "38 min",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80",
  },
  {
    id: 3,
    title: "Identidad en Cristo",
    series: "Quién Eres Tú",
    speaker: "Pastora Ana Flores",
    duration: "35 min",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80",
  },
];

export default function SermonGrid() {
  const ref = useScrollReveal();
  const [featured, ...rest] = sermons;

  return (
    <section id="mensajes" className="bg-ndfm-dark py-20 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div ref={ref} className="text-center mb-14 fade-up">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ÚLTIMOS MENSAJES</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>Predicaciones de Esta Semana</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 mb-10">
          {/* Featured */}
          <div className="relative rounded-2xl overflow-hidden group cursor-pointer">
            <img src={featured.image} alt={featured.title} className="w-full h-[420px] object-cover group-hover:scale-[1.03] transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.92)] via-[rgba(23,20,17,0.3)] to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-ndfm-gold flex items-center justify-center shadow-gold group-hover:scale-110 transition-transform duration-200">
                <span className="text-ndfm-dark text-xl ml-1">▶</span>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full mb-3">
                {featured.series}
              </span>
              <h3 className="font-serif font-bold text-white text-2xl mb-2">{featured.title}</h3>
              <p className="font-sans text-[12px] text-white/60">{featured.speaker} · {featured.duration}</p>
            </div>
          </div>

          {/* Side cards */}
          <div className="flex flex-col gap-6">
            {rest.map((s) => (
              <div key={s.id} className="flex gap-4 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group cursor-pointer hover:border-[rgba(209,171,92,0.4)] transition-all duration-200">
                <div className="relative w-[120px] flex-shrink-0">
                  <img src={s.image} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-9 h-9 rounded-full bg-ndfm-gold/90 flex items-center justify-center">
                      <span className="text-ndfm-dark text-xs ml-0.5">▶</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 flex flex-col justify-center">
                  <span className="font-sans text-[9px] font-bold text-ndfm-gold tracking-wider uppercase mb-1">{s.series}</span>
                  <h4 className="font-serif font-semibold text-white text-[15px] mb-1">{s.title}</h4>
                  <p className="font-sans text-[11px] text-white/50">{s.speaker} · {s.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4 justify-center flex-wrap">
          <button className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-7 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200">
            Ver el Sermón Más Reciente →
          </button>
          <button className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.55)] font-sans font-bold text-[14px] px-7 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] transition-all duration-200">
            Explorar Todas las Series →
          </button>
        </div>
      </div>
    </section>
  );
}