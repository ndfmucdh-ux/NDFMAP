const ministries = [
  {
    title: "Niños NDFM",
    icon: "👶",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&q=80",
    cta: "Registrar a Mi Hijo/a →",
    href: "#visita",
  },
  {
    title: "Jóvenes NDFM",
    icon: "🔥",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
    cta: "Unirme al Grupo →",
    href: "#visita",
  },
  {
    title: "Mujeres en Fe",
    icon: "👩",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80",
    cta: "Ver Próxima Reunión →",
    href: "#eventos",
  },
  {
    title: "Matrimonios",
    icon: "💑",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=800&q=80",
    cta: "Conectar con el Ministerio →",
    href: "#visita",
  },
];

export default function MinistryGrid() {
  const scrollTo = (href) => {
    const el = document.querySelector(href);
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
  };

  return (
    <section id="comunidad" className="bg-ndfm-dark py-20 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-14">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ENCUENTRA TU LUGAR</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Nuestra Comunidad
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {ministries.map((m) => (
            <div key={m.title} className="relative rounded-2xl overflow-hidden aspect-[4/3] group cursor-pointer">
              <img src={m.image} alt={m.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.92)] via-[rgba(23,20,17,0.35)] to-transparent transition-all duration-300 group-hover:from-[rgba(23,20,17,0.97)] group-hover:via-[rgba(23,20,17,0.55)]" />
              <div className="absolute inset-0 flex flex-col justify-end p-4 lg:p-5">
                <span className="text-xl mb-2">{m.icon}</span>
                <h3 className="font-serif font-bold text-white text-[16px] lg:text-[18px] mb-2">{m.title}</h3>
                <button
                  onClick={() => scrollTo(m.href)}
                  className="opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] lg:text-[12px] px-4 py-2 rounded-full self-start"
                >
                  {m.cta}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.55)] font-sans font-bold text-[14px] px-8 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] transition-all duration-200">
            Ver Todos los Ministerios →
          </button>
        </div>
      </div>
    </section>
  );
}