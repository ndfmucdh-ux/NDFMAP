import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useState, useEffect, useRef } from "react";

const categories = ["Todos", "Servicios", "Eventos", "Jóvenes", "Matrimonios", "Comunidad"];

const photos = [
  { id: 1, src: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80", cat: "Servicios", label: "Noche de Adoración" },
  { id: 2, src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80", cat: "Jóvenes", label: "YouthVerse Weekend" },
  { id: 3, src: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=800&q=80", cat: "Matrimonios", label: "Retiro de Matrimonios" },
  { id: 4, src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80", cat: "Comunidad", label: "Grupos Pequeños" },
  { id: 5, src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80", cat: "Servicios", label: "Celebración Principal" },
  { id: 6, src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80", cat: "Eventos", label: "Conferencia Familiar" },
  { id: 7, src: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80", cat: "Jóvenes", label: "Retiro YouthVerse" },
  { id: 8, src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80", cat: "Comunidad", label: "Ministerio de Mujeres" },
  { id: 9, src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80", cat: "Servicios", label: "Domingo de Alabanza" },
  { id: 10, src: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80", cat: "Eventos", label: "Día de Comunidad" },
  { id: 11, src: "https://images.unsplash.com/photo-1567521464027-f127ff144326?w=800&q=80", cat: "Comunidad", label: "Almuerzo Comunitario" },
  { id: 12, src: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&q=80", cat: "Servicios", label: "Bienvenida de Visitantes" },
];

export default function Galeria() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [lightbox, setLightbox] = useState(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = activeCategory === "Todos" ? photos : photos.filter((p) => p.cat === activeCategory);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-32 px-6 text-center overflow-hidden pt-36">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" alt="Media" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.85)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto px-6">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              GALERÍA Y MEDIA
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1.05 }}>
              Momentos que Cuentan Su Historia
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Cada imagen captura un momento donde el Padre estuvo presente en nuestra comunidad.
            </p>
          </div>
        </div>
      </section>

      {/* Filter */}
      <section className="py-10 px-6 lg:px-20 bg-ndfm-deeper sticky top-[72px] z-40 border-b border-white/5">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all duration-200 ${
                cat === activeCategory
                  ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                  : "bg-transparent text-white/55 border-white/20 hover:border-ndfm-gold/40 hover:text-white/80"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {filtered.map((photo, i) => (
              <div
                key={photo.id}
                onClick={() => setLightbox(photo)}
                className={`break-inside-avoid rounded-2xl overflow-hidden cursor-pointer group relative transition-all duration-500 hover:shadow-[0_0_30px_rgba(209,171,92,0.2)] ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 50}ms` }}
              >
                <img
                  src={photo.src}
                  alt={photo.label}
                  className="w-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.75)] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <div>
                    <span className="block font-sans text-[9px] font-bold tracking-wider text-ndfm-gold uppercase mb-1">{photo.cat}</span>
                    <p className="font-serif font-bold text-white text-[15px]">{photo.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.93)] flex items-center justify-center p-6"
          onClick={() => setLightbox(null)}
        >
          <div className="max-w-[900px] w-full" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.src.replace("w=800", "w=1200")} alt={lightbox.label} className="w-full rounded-2xl shadow-2xl" />
            <div className="mt-4 text-center">
              <span className="font-sans text-[10px] font-bold tracking-wider text-ndfm-gold uppercase">{lightbox.cat}</span>
              <p className="font-serif text-white text-[18px]">{lightbox.label}</p>
            </div>
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center text-xl hover:bg-white/20 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}