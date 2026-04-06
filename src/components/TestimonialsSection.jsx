const testimonials = [
  {
    quote: "Llegué quebrantada y sin esperanza. NDFM fue el lugar donde el Padre restauró mi familia y me dio un nuevo propósito. Hoy camino con fe.",
    name: "María González",
    role: "Ministerio de Mujeres",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
  },
  {
    quote: "Los jóvenes NDFM me enseñaron que la fe no es aburrida. Encontré mis mejores amigos y encontré al Padre al mismo tiempo.",
    name: "Carlos Jiménez",
    role: "Jóvenes NDFM",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
  },
  {
    quote: "Llegamos como familia sin dirección. Esta iglesia nos dio estructura, comunidad y una fe que ahora transmitimos a nuestros hijos.",
    name: "Roberto y Ana Torres",
    role: "Ministerio de Matrimonios",
    avatar: "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=200&q=80",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="bg-ndfm-cream py-20 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-14">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">HISTORIAS DE FE</span>
          <h2 className="font-serif font-bold text-ndfm-dark mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Vidas Transformadas
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white rounded-2xl p-7 shadow-sm border border-[rgba(224,214,194,0.6)] hover:shadow-md hover:border-[rgba(209,171,92,0.3)] transition-all duration-200">
              <span className="block font-serif font-black text-ndfm-gold mb-4" style={{ fontSize: "48px", lineHeight: 0.6 }}>"</span>
              <p className="font-serif italic text-ndfm-gray text-[15px] leading-[1.8] mb-6">{t.quote}</p>
              <div className="flex items-center gap-3 pt-4 border-t border-[rgba(224,214,194,0.5)]">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-ndfm-gold" />
                <div>
                  <p className="font-sans font-bold text-ndfm-dark text-[14px]">{t.name}</p>
                  <p className="font-sans text-[11px] text-ndfm-gray">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.55)] font-sans font-bold text-[14px] px-8 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark hover:scale-[1.03] transition-all duration-200">
            Comparte Tu Historia →
          </button>
        </div>
      </div>
    </section>
  );
}