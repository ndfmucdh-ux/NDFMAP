import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";

const sections = [
  {
    label: "Casas de Vida",
    sub: "Grupos en casa",
    href: "/casas-de-vida",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
    description: "El discipulado más profundo ocurre en el hogar. Encuentra tu grupo y crece en comunidad genuina.",
    badge: "Grupos Activos",
  },
  {
    label: "Sistema de Oración",
    sub: "Intercesión & Peticiones",
    href: "/oracion",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
    description: "Envía tus peticiones y únete a la red de intercesores que ora por nuestra comunidad cada día.",
    badge: "Abierto 24/7",
  },
  {
    label: "Muro de Oración",
    sub: "Intercede por otros",
    href: "/muro-oracion",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
    description: "Un espacio comunitario donde la iglesia se une en oración. Ve y ora por las peticiones de otros.",
    badge: "Comunidad",
  },
  {
    label: "Testimonios",
    sub: "Historias de transformación",
    href: "/testimonios",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=700&q=80",
    description: "Historias reales de personas cuya vida fue transformada por el poder del Padre.",
    badge: "Inspiración",
  },
  {
    label: "Onboarding — Nuevos",
    sub: "Tu primer paso con NDFM",
    href: "/onboarding",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&q=80",
    description: "Bienvenido a la familia. Aprende quiénes somos, qué creemos y cómo conectarte con nosotros.",
    badge: "Bienvenida",
  },
  {
    label: "Devocionales",
    sub: "Reflexiones diarias",
    href: "/devocionales",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80",
    description: "Reflexiones breves, versículos poderosos y aplicaciones prácticas para tu fe diaria.",
    badge: "Diario",
  },
];

export default function ComunidadHub() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.05 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-28 pt-36 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
            alt="Comunidad"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-10 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              COMUNIDAD NDFM
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1.05 }}>
              Encuentra Tu Lugar
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              La comunidad no es solo un programa — es el corazón del Reino. Conéctate, ora, crece y comparte tu historia.
            </p>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((s, i) => (
            <a
              key={i}
              href={s.href}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className={`relative rounded-2xl overflow-hidden group cursor-pointer block transition-all duration-500 ${
                visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="relative h-[240px] overflow-hidden">
                <img
                  src={s.image}
                  alt={s.label}
                  className={`w-full h-full object-cover transition-transform duration-700 ${hovered === i ? "scale-[1.07]" : "scale-100"}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.92)] via-[rgba(15,13,11,0.4)] to-transparent" />
                <div className={`absolute inset-0 rounded-2xl border transition-all duration-300 ${hovered === i ? "border-[rgba(209,171,92,0.6)]" : "border-[rgba(209,171,92,0.15)]"}`} />
                <span className="absolute top-4 left-4 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-3 py-1 rounded-full">
                  {s.badge}
                </span>
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="font-serif font-bold text-white text-[22px] leading-tight mb-1">{s.label}</h3>
                  <p className="font-sans text-[11px] text-white/50 mb-3">{s.sub}</p>
                  <p className="font-serif text-white/65 text-[13px] leading-relaxed mb-3">{s.description}</p>
                  <div className={`h-0.5 bg-ndfm-gold transition-all duration-400 ${hovered === i ? "w-12" : "w-0"}`} />
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Scripture CTA */}
      <section className="py-20 px-6 bg-ndfm-dark text-center">
        <div className="max-w-[700px] mx-auto">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-4">JUNTOS</span>
          <blockquote className="font-serif italic text-white/80 text-[20px] leading-relaxed mb-4">
            "Partiendo el pan en las casas, comían juntos con alegría y sencillez de corazón."
          </blockquote>
          <cite className="font-sans text-[12px] font-bold tracking-[2px] text-ndfm-gold not-italic">— Hechos 2:46</cite>
        </div>
      </section>

      <Footer />
    </div>
  );
}