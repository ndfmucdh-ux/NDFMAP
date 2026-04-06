import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const ministerios = [
  { label: "SuperKids", sub: "Ministerio Infantil · 0–12 años", href: "/superkids", image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&q=80", color: "from-[rgba(209,171,92,0.3)]" },
  { label: "YouthVerse", sub: "Ministerio de Jóvenes", href: "/youthverse", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", color: "from-[rgba(209,171,92,0.25)]" },
  { label: "Hijas del Rey", sub: "Ministerio de Mujeres", href: "/hijas-del-rey", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=700&q=80", color: "from-[rgba(209,171,92,0.28)]" },
  { label: "Hijos del Rey", sub: "Ministerio de Hombres", href: "/hijos-del-rey", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=700&q=80", color: "from-[rgba(209,171,92,0.28)]" },
  { label: "Matrimonios de Influencia", sub: "Ministerio de Parejas", href: "/matrimonios", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80", color: "from-[rgba(209,171,92,0.3)]" },
  { label: "Voluntarios", sub: "Sirve en el Reino", href: "/voluntarios", image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=700&q=80", color: "from-[rgba(209,171,92,0.22)]" },
];

export default function MinisteriosHub() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden pt-20">
        <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80" alt="Ministerios" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.92)] to-[rgba(15,13,11,0.75)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MINISTERIOS NDFM</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(38px,6vw,64px)", lineHeight: 1.05 }}>Encuentra Tu Lugar</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Cada ministerio es una puerta de entrada a tu propósito. Hay un equipo esperándote.</p>
          </div>
        </div>
      </section>

      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {ministerios.map((tile, i) => (
              <a
                key={i}
                href={tile.href}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                className={`relative rounded-2xl overflow-hidden h-[200px] md:h-[240px] block transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"} ${hovered === i ? "scale-[1.03] shadow-[0_20px_60px_rgba(0,0,0,0.5)]" : "scale-100"}`}
                style={{ transitionDelay: `${i * 70}ms` }}
              >
                <img src={tile.image} alt={tile.label} className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${hovered === i ? "scale-[1.08]" : "scale-100"}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.95)] via-[rgba(15,13,11,0.45)] to-transparent" />
                <div className={`absolute inset-0 bg-gradient-to-br ${tile.color} to-transparent transition-opacity duration-300 ${hovered === i ? "opacity-100" : "opacity-0"}`} />
                <div className={`absolute inset-0 rounded-2xl border transition-all duration-300 ${hovered === i ? "border-[rgba(209,171,92,0.6)]" : "border-[rgba(209,171,92,0.15)]"}`} />
                <div className="absolute inset-0 p-5 flex flex-col justify-end">
                  <h3 className="font-serif font-bold text-white text-[18px] leading-tight mb-1">{tile.label}</h3>
                  <p className="font-sans text-[11px] text-white/55">{tile.sub}</p>
                  <div className={`h-0.5 bg-ndfm-gold mt-2 transition-all duration-300 ${hovered === i ? "w-10" : "w-0"}`} />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}