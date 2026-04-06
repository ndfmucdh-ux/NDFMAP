import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const series = [
  {
    id: 1,
    title: "Identidad en el Reino",
    description: "Una serie transformadora sobre quiénes somos en el Padre y cómo esa identidad cambia la manera en que vivimos cada día.",
    parts: 6,
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80",
    category: "Identidad",
    status: "Completada",
    year: "2026",
  },
  {
    id: 2,
    title: "Diseño y Gobierno",
    description: "El Padre diseñó al hombre para gobernar. Esta serie explora el mandato original del Génesis y cómo vivir desde ese diseño hoy.",
    parts: 4,
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80",
    category: "Reino",
    status: "En curso",
    year: "2026",
  },
  {
    id: 3,
    title: "Paternidad",
    description: "Dios no es simplemente un Señor — es nuestro Padre. Descubre cómo esta verdad transforma tu relación con Él y con otros.",
    parts: 5,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    category: "Paternidad",
    status: "Completada",
    year: "2025",
  },
  {
    id: 4,
    title: "Fe Viva",
    description: "La fe bíblica es una fuerza activa que mueve montañas y transforma realidades. Aprende a vivir desde la fe, no desde el miedo.",
    parts: 3,
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80",
    category: "Fe",
    status: "Completada",
    year: "2025",
  },
  {
    id: 5,
    title: "Familia del Reino",
    description: "El hogar bíblico como unidad de gobierno del Reino. Matrimonio, paternidad y relaciones desde la perspectiva del cielo.",
    parts: 7,
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
    category: "Familia",
    status: "Completada",
    year: "2025",
  },
];

export default function SeriesPredicaciones() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-32 pt-36 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1600&q=80" alt="Series" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              SERIES DE PREDICACIONES
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Estudia la Palabra en Profundidad
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Series temáticas diseñadas para llevarte de la superficie a la profundidad del corazón del Padre.
            </p>
          </div>
        </div>
      </section>

      {/* Series grid */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto space-y-6">
          {series.map((s, i) => (
            <div
              key={s.id}
              className={`grid lg:grid-cols-[300px_1fr] gap-0 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group cursor-pointer hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-400 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="relative h-[200px] lg:h-auto overflow-hidden">
                <img src={s.image} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[rgba(33,31,26,0.3)] lg:block hidden" />
              </div>
              <div className="p-7 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  <span className="font-sans text-[9px] font-bold text-ndfm-gold tracking-wider uppercase bg-[rgba(209,171,92,0.12)] px-3 py-1 rounded-full border border-[rgba(209,171,92,0.2)]">
                    {s.category}
                  </span>
                  <span className={`font-sans text-[9px] font-bold tracking-wider uppercase px-3 py-1 rounded-full ${
                    s.status === "En curso"
                      ? "bg-green-900/30 text-green-300 border border-green-700/30"
                      : "bg-white/5 text-white/40 border border-white/10"
                  }`}>
                    {s.status}
                  </span>
                  <span className="font-sans text-[11px] text-white/30">{s.year}</span>
                </div>
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">{s.title}</h3>
                <p className="font-serif text-white/60 text-[15px] leading-relaxed mb-5">{s.description}</p>
                <div className="flex items-center gap-6">
                  <span className="font-sans text-[13px] text-white/40">{s.parts} mensajes</span>
                  <button className="font-sans text-[13px] font-bold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    Ver Serie Completa →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}