import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const preachers = [
  {
    name: "Pastor Líder",
    title: "Pastor Principal — NDFM-UCDH",
    bio: "Apasionado por el Reino del Padre y el discipulado profundo. Su ministerio se centra en la revelación de la paternidad de Dios y el gobierno del Reino en cada área de la vida.",
    messages: 48,
    series: 6,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80",
    topics: ["Identidad", "Paternidad", "Reino", "Gobierno"],
  },
  {
    name: "Pastora de Mujeres",
    title: "Liderazgo — Hijas del Rey",
    bio: "Un corazón para ver a las mujeres caminar en su plenitud como hijas del Padre. Ministra con unción, gracia y autoridad bíblica.",
    messages: 24,
    series: 3,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
    topics: ["Identidad Femenina", "Familia", "Sanidad"],
  },
  {
    name: "Ministro de Jóvenes",
    title: "Director — YouthVerse",
    bio: "Líder que enciende la fe en la próxima generación. Conecta la verdad bíblica con el lenguaje y el corazón de los jóvenes de hoy.",
    messages: 18,
    series: 2,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    topics: ["Propósito", "Identidad", "Fe"],
  },
];

export default function Predicadores() {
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
          <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80" alt="Predicadores" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              PREDICADORES
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Voces del Reino
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Siervos del Padre llamados a proclamar Su Palabra con poder, amor y claridad.
            </p>
          </div>
        </div>
      </section>

      {/* Preachers */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1100px] mx-auto space-y-8">
          {preachers.map((p, i) => (
            <div
              key={i}
              className={`grid lg:grid-cols-[220px_1fr] gap-0 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl overflow-hidden hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.4)] transition-all duration-400 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="relative h-[220px] lg:h-auto">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.5)] to-transparent lg:hidden" />
              </div>
              <div className="p-8">
                <h3 className="font-serif font-bold text-white text-[24px] mb-1">{p.name}</h3>
                <p className="font-sans text-[12px] font-bold text-ndfm-gold tracking-wider uppercase mb-4">{p.title}</p>
                <div className="w-8 h-0.5 bg-ndfm-gold mb-5" />
                <p className="font-serif text-white/65 text-[15px] leading-[1.8] mb-6">{p.bio}</p>
                <div className="flex items-center gap-6 mb-5 flex-wrap">
                  <div className="text-center">
                    <p className="font-sans font-black text-ndfm-gold text-[22px]">{p.messages}</p>
                    <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider">Mensajes</p>
                  </div>
                  <div className="text-center">
                    <p className="font-sans font-black text-ndfm-gold text-[22px]">{p.series}</p>
                    <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider">Series</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.topics.map((t) => (
                    <span key={t} className="font-sans text-[10px] font-semibold text-ndfm-gold border border-[rgba(209,171,92,0.3)] px-3 py-1 rounded-full bg-[rgba(209,171,92,0.07)]">
                      {t}
                    </span>
                  ))}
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