import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Download, FileText, Music, BookOpen, Film } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const resources = [
  { id: 1, title: "Guía de Devocional — Abril 2026", category: "Devocional", type: "PDF", size: "2.4 MB", icon: FileText, color: "text-amber-400" },
  { id: 2, title: "Serie: Identidad en el Padre", category: "Serie", type: "PDF", size: "5.1 MB", icon: BookOpen, color: "text-blue-400" },
  { id: 3, title: "Pistas de Adoración — Pack 1", category: "Música", type: "ZIP", size: "48 MB", icon: Music, color: "text-green-400" },
  { id: 4, title: "Presentación — Conferencia Familia", category: "Presentación", type: "PDF", size: "8.3 MB", icon: Film, color: "text-purple-400" },
  { id: 5, title: "Manual del Líder de Casa de Vida", category: "Liderazgo", type: "PDF", size: "3.7 MB", icon: BookOpen, color: "text-rose-400" },
  { id: 6, title: "Estudio Bíblico — Gobierno del Reino", category: "Estudio", type: "PDF", size: "1.9 MB", icon: FileText, color: "text-amber-400" },
  { id: 7, title: "Guía de Oración Intercesora", category: "Oración", type: "PDF", size: "1.2 MB", icon: FileText, color: "text-cyan-400" },
  { id: 8, title: "Material SuperKids — Trimestre 2", category: "Niños", type: "PDF", size: "4.5 MB", icon: BookOpen, color: "text-orange-400" },
];

const categories = ["Todos", "Devocional", "Serie", "Música", "Liderazgo", "Estudio", "Oración", "Niños"];

export default function CentroDescargas() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const filtered = activeCategory === "Todos" ? resources : resources.filter(r => r.category === activeCategory);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1600&q=80" alt="Descargas" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">RECURSOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Centro de Descargas
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Materiales, guías y recursos para tu crecimiento espiritual y el de tu familia.
            </p>
          </div>
        </div>
      </section>

      <div className="bg-ndfm-darker py-6 px-6 lg:px-20 border-b border-white/5 sticky top-[72px] z-30">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap justify-center">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/55 border-white/20 hover:border-white/40"}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((res, i) => {
            const Icon = res.icon;
            return (
              <div
                key={res.id}
                className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)] transition-all duration-300 group ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${res.color}`}>
                    <Icon size={22} />
                  </div>
                  <span className="font-sans text-[9px] font-bold text-white/30 bg-white/5 px-2 py-1 rounded-full">{res.type}</span>
                </div>
                <h4 className="font-serif font-bold text-white text-[15px] leading-tight mb-2">{res.title}</h4>
                <p className="font-sans text-[11px] text-ndfm-gold mb-1">{res.category}</p>
                <p className="font-sans text-[11px] text-white/30 mb-5">{res.size}</p>
                <button className="w-full flex items-center justify-center gap-2 border border-[rgba(209,171,92,0.3)] text-ndfm-gold font-sans font-semibold text-[12px] py-2.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all duration-200">
                  <Download size={13} /> Descargar
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}