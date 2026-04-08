import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const tiles = [
  { label: "Blog de Predicaciones", sub: "Mensajes recientes", href: "/blog-predicaciones", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80", color: "from-[rgba(209,171,92,0.3)]" },
  { label: "Series de Predicaciones", sub: "Colecciones temáticas", href: "/series-predicaciones", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80", color: "from-[rgba(209,171,92,0.25)]" },
  { label: "Predicadores", sub: "Directorio de líderes", href: "/predicadores", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=700&q=80", color: "from-[rgba(209,171,92,0.28)]" },
  { label: "Galería y Media", sub: "Fotos y videos", href: "/galeria", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", color: "from-[rgba(209,171,92,0.3)]" },
  { label: "Centro de Descargas", sub: "Recursos y materiales", href: "/descargas", image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700&q=80", color: "from-[rgba(209,171,92,0.22)]" },
];

export default function MensajesHub() {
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
        <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80" alt="Mensajes" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.92)] to-[rgba(15,13,11,0.75)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MENSAJES NDFM</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(38px,6vw,64px)", lineHeight: 1.05 }}>Palabra que Transforma</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Accede al archivo completo de mensajes, series, predicadores y recursos del ministerio.</p>
          </div>
        </div>
      </section>

      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {tiles.map((tile, i) => (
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