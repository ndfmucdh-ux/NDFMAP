const events = [
  {
    id: 1,
    title: "Noche de Adoración",
    category: "Adoración",
    day: "12",
    month: "ABR",
    time: "7:00 PM",
    location: "Santuario Principal",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
  },
  {
    id: 2,
    title: "Retiro de Jóvenes NDFM",
    category: "Jóvenes",
    day: "19",
    month: "ABR",
    time: "Sábado todo el día",
    location: "Camp Lake Michigan",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  },
  {
    id: 3,
    title: "Conferencia de Familia",
    category: "Familia",
    day: "26",
    month: "ABR",
    time: "10:00 AM – 5:00 PM",
    location: "Salón Multiusos",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80",
  },
];

export default function EventsSection() {
  return (
    <section id="eventos" className="bg-[#1C1916] py-20 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-14">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">PRÓXIMOS EVENTOS</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Únete a lo que Está Pasando
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {events.map((ev) => (
            <div key={ev.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer">
              <div className="relative h-[200px] overflow-hidden">
                <img src={ev.image} alt={ev.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.6)] to-transparent" />
                <span className="absolute top-4 left-4 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">
                  {ev.category}
                </span>
              </div>
              <div className="p-5 flex gap-4 items-start">
                <div className="flex-shrink-0 text-center w-12">
                  <span className="block font-sans font-black text-ndfm-gold text-[28px] leading-none">{ev.day}</span>
                  <span className="font-sans text-[10px] font-bold tracking-wider text-white/40 uppercase">{ev.month}</span>
                </div>
                <div>
                  <h4 className="font-serif font-bold text-white text-[17px] mb-1">{ev.title}</h4>
                  <p className="font-sans text-[12px] text-white/50 mb-3">{ev.time} · {ev.location}</p>
                  <button onClick={() => window.location.href='/calendario'} className="font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    Ver Detalles →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button onClick={() => window.location.href='/calendario'} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] active:scale-[0.97] transition-all duration-200">
            Ver Calendario Completo →
          </button>
        </div>
      </div>
    </section>
  );
}