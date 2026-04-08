import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { Play, Clock, Search, X } from "lucide-react";

const sermons = [
  { id: 1, title: "Diseño y Propósito del Padre", speaker: "Pastor Principal", series: "Identidad en el Reino", date: "30 Mar 2026", duration: "52 min", category: "Identidad", thumbnail: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80", featured: true },
  { id: 2, title: "El Hijo que Gobierna", speaker: "Pastor Principal", series: "Gobierno del Reino", date: "23 Mar 2026", duration: "48 min", category: "Reino", thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", featured: false },
  { id: 3, title: "Paternidad Espiritual", speaker: "Pastor Principal", series: "Paternidad", date: "16 Mar 2026", duration: "55 min", category: "Paternidad", thumbnail: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80", featured: false },
  { id: 4, title: "Identidad de Hijo", speaker: "Líder de Jóvenes", series: "YouthVerse", date: "9 Mar 2026", duration: "40 min", category: "Identidad", thumbnail: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", featured: false },
  { id: 5, title: "La Nación del Padre", speaker: "Pastor Principal", series: "Identidad en el Reino", date: "2 Mar 2026", duration: "58 min", category: "Reino", thumbnail: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", featured: false },
  { id: 6, title: "Casas que Transforman", speaker: "Equipo de Liderazgo", series: "Casas de Vida", date: "23 Feb 2026", duration: "44 min", category: "Comunidad", thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80", featured: false },
];

const CATEGORIES = ["Todos", "Identidad", "Reino", "Paternidad", "Comunidad"];

export default function BlogPredicaciones() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const featured = sermons.find(s => s.featured);
  const q = searchQuery.toLowerCase();
  const filtered = sermons
    .filter(s => !s.featured)
    .filter(s => activeCategory === "Todos" || s.category === activeCategory)
    .filter(s => !q || s.title.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q) || s.series.toLowerCase().includes(q));

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80" alt="Predicaciones" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">PREDICACIONES</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>Blog de Mensajes</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Mensajes que edifican, transforman y revelan el corazón del Padre.</p>
          </div>
        </div>
      </section>

      {/* Featured */}
      {featured && !q && (
        <section className="py-14 px-6 lg:px-20 bg-ndfm-deeper">
          <div className="max-w-[1200px] mx-auto">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-6">MENSAJE DESTACADO</span>
            <div className="grid lg:grid-cols-2 gap-8 bg-ndfm-surface border border-[rgba(209,171,92,0.25)] rounded-3xl overflow-hidden">
              <div className="relative h-[280px] lg:h-auto overflow-hidden group">
                <img src={featured.thumbnail} alt={featured.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.4)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                    <Play size={24} className="text-ndfm-dark ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-8 flex flex-col justify-center">
                <span className="inline-block font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full mb-3">{featured.series}</span>
                <h3 className="font-serif font-bold text-white text-[26px] mb-2 leading-tight">{featured.title}</h3>
                <p className="font-sans font-bold text-ndfm-gold text-[13px] mb-1">{featured.speaker}</p>
                <div className="flex items-center gap-3 text-white/40 font-sans text-[12px] mb-6">
                  <span>{featured.date}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock size={11} />{featured.duration}</span>
                </div>
                <a href="https://www.youtube.com/@naciondefe" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all w-fit">
                  <Play size={14} /> Ver Mensaje
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search + Filter */}
      <div className="px-6 lg:px-20 py-6 bg-ndfm-dark border-b border-white/5">
        <div className="max-w-[1200px] mx-auto space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, predicador o serie..."
              className="w-full pl-11 pr-10 py-3 font-serif text-[14px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
          {/* Category filter */}
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section ref={ref} className="py-14 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          {searchQuery && (
            <p className="font-sans text-[13px] text-white/40 mb-6">
              {filtered.length} resultado{filtered.length !== 1 ? "s" : ""} para "<span className="text-ndfm-gold">{searchQuery}</span>"
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((s, i) => (
              <div key={s.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 60}ms` }}>
                <div className="relative h-[180px] overflow-hidden">
                  <img src={s.thumbnail} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.45)]" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                      <Play size={18} className="text-ndfm-dark ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 flex items-center gap-1 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <Clock size={9} />{s.duration}
                  </span>
                </div>
                <div className="p-5">
                  <span className="block font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-1">{s.series}</span>
                  <h4 className="font-serif font-bold text-white text-[16px] mb-1 leading-tight">{s.title}</h4>
                  <p className="font-sans font-semibold text-ndfm-gold text-[12px] mb-1">{s.speaker}</p>
                  <p className="font-sans text-[11px] text-white/35">{s.date}</p>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-16">
                <Search size={40} className="text-white/15 mx-auto mb-4" />
                <p className="font-serif text-white/35 text-[18px]">No se encontraron mensajes.</p>
                <button onClick={() => { setSearchQuery(""); setActiveCategory("Todos"); }} className="mt-3 font-sans text-[12px] text-ndfm-gold hover:underline">Limpiar búsqueda</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}