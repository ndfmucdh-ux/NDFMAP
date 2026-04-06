import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { Download, FileText, Music, BookOpen, Video, Search } from "lucide-react";

const categories = ["Todos", "Planes de Lectura", "Guías de Estudio", "Música", "Videos", "Devocionales"];

const recursos = [
  { id: 1, title: "Plan de Lectura — Evangelio de Juan", description: "21 días siguiendo el Evangelio de Juan. Perfecto para nuevos creyentes.", category: "Planes de Lectura", type: "PDF", size: "1.2 MB", icon: BookOpen, image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=80", featured: true },
  { id: 2, title: "Guía de Estudio — Diseño y Paternidad", description: "Material de estudio en grupo sobre los pilares doctrinales de NDFM.", category: "Guías de Estudio", type: "PDF", size: "2.4 MB", icon: FileText, image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&q=80", featured: true },
  { id: 3, title: "Devocional Semanal — Semana 14", description: "Reflexión semanal sobre el texto de Romanos 8. Con preguntas de aplicación.", category: "Devocionales", type: "PDF", size: "0.8 MB", icon: BookOpen, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80", featured: false },
  { id: 4, title: "Pista Musical — Noche de Adoración", description: "Pista de fondo instrumental de la Noche de Adoración de Marzo 2026.", category: "Música", type: "MP3", size: "8.3 MB", icon: Music, image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80", featured: false },
  { id: 5, title: "Serie — Reino & Gobierno (Sesión 1)", description: "Video completo de la primera sesión de la serie doctrinal principal del año.", category: "Videos", type: "MP4", size: "245 MB", icon: Video, image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80", featured: false },
  { id: 6, title: "Guía Casa de Vida — Matrimonios", description: "Guía completa para líderes de Casa de Vida que trabajan con parejas.", category: "Guías de Estudio", type: "PDF", size: "3.1 MB", icon: FileText, image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=80", featured: false },
];

const typeColors = {
  PDF: "bg-red-900/30 text-red-300 border border-red-700/30",
  MP3: "bg-blue-900/30 text-blue-300 border border-blue-700/30",
  MP4: "bg-purple-900/30 text-purple-300 border border-purple-700/30",
};

export default function CentroDescargas() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(false);
  const [downloading, setDownloading] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const filtered = recursos.filter((r) => {
    const matchCat = activeCategory === "Todos" || r.category === activeCategory;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = filtered.filter((r) => r.featured);
  const rest = filtered.filter((r) => !r.featured);

  const handleDownload = (id, title) => {
    setDownloading(id);
    setTimeout(() => { setDownloading(null); }, 1500);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden pt-20">
        <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1600&q=80" alt="Descargas" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">RECURSOS GRATUITOS</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(38px,6vw,64px)", lineHeight: 1.05 }}>Centro de Descargas</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Materiales de discipulado, planes de lectura, guías de estudio y más — todos gratuitos.</p>
          </div>
        </div>
      </section>

      <div className="bg-ndfm-surface border-b border-white/5 py-6 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-[360px]">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar recursos..." className="w-full pl-10 pr-4 py-2.5 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-full focus:outline-none focus:border-ndfm-gold transition-all" />
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {categories.map((cat) => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/50 border-white/15 hover:border-white/35"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          {featured.length > 0 && (
            <div className="mb-10">
              <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5">DESTACADOS</h3>
              <div className="grid md:grid-cols-2 gap-5">
                {featured.map((r, i) => (
                  <div key={r.id} className={`flex gap-5 bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl overflow-hidden hover:border-[rgba(209,171,92,0.5)] transition-all duration-300 group ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 80}ms` }}>
                    <div className="w-[120px] flex-shrink-0 overflow-hidden">
                      <img src={r.image} alt={r.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500" />
                    </div>
                    <div className="p-5 flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded-full ${typeColors[r.type]}`}>{r.type}</span>
                          <span className="font-sans text-[10px] text-ndfm-gold font-semibold">{r.category}</span>
                        </div>
                        <h4 className="font-serif font-bold text-white text-[16px] mb-1 leading-tight">{r.title}</h4>
                        <p className="font-serif text-white/50 text-[13px] leading-relaxed">{r.description}</p>
                      </div>
                      <button onClick={() => handleDownload(r.id, r.title)} className="mt-3 flex items-center gap-2 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                        {downloading === r.id ? <span className="flex items-center gap-2"><span className="w-3 h-3 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" />Descargando...</span> : <><Download size={14} />Descargar ({r.size})</>}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rest.length > 0 && (
            <div>
              <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-5">TODOS LOS RECURSOS</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {rest.map((r, i) => (
                  <div key={r.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden hover:border-[rgba(209,171,92,0.45)] transition-all duration-300 group ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 60}ms` }}>
                    <div className="relative h-[140px] overflow-hidden">
                      <img src={r.image} alt={r.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,13,11,0.8)] to-transparent" />
                      <span className={`absolute top-3 left-3 font-sans text-[9px] font-bold px-2.5 py-1 rounded-full ${typeColors[r.type]}`}>{r.type}</span>
                    </div>
                    <div className="p-5">
                      <span className="font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider">{r.category}</span>
                      <h4 className="font-serif font-bold text-white text-[15px] mt-1 mb-2 leading-tight">{r.title}</h4>
                      <p className="font-serif text-white/50 text-[12px] leading-relaxed mb-4 line-clamp-2">{r.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-sans text-[11px] text-white/30">{r.size}</span>
                        <button onClick={() => handleDownload(r.id, r.title)} className="flex items-center gap-1.5 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                          {downloading === r.id ? <span className="w-3 h-3 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <Download size={13} />}
                          Descargar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="font-serif text-white/40 text-[18px]">No se encontraron recursos.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}