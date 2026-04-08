import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, BookOpen } from "lucide-react";

const SERIES = [
  { id: 1, title: "Identidad en el Reino", count: 6, year: "2026", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80", description: "Descubriendo quiénes somos como hijos del Padre en el reino de Dios." },
  { id: 2, title: "Gobierno del Reino", count: 4, year: "2026", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", description: "Aprendiendo a gobernar desde la posición de hijos e hijas del Padre." },
  { id: 3, title: "Paternidad", count: 5, year: "2025", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80", description: "El corazón del Padre revelado a través de su Palabra." },
  { id: 4, title: "Casas de Vida", count: 3, year: "2025", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80", description: "Comunidades que transforman desde el hogar hacia la ciudad." },
  { id: 5, title: "Fe que Mueve Montañas", count: 8, year: "2025", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", description: "Fundamentos de una fe viva y activa en lo cotidiano." },
  { id: 6, title: "Nación de Fe", count: 7, year: "2024", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", description: "La visión de una iglesia que impacta naciones." },
];

export default function SeriesPredicaciones() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">SERIES</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Series de Predicaciones</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Explora colecciones temáticas de mensajes que edifican y transforman.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERIES.map(s => (
            <div key={s.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer">
              <div className="relative h-[200px] overflow-hidden">
                <img src={s.image} alt={s.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.5)]" />
                <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full">
                  <BookOpen size={10} />{s.count} mensajes
                </div>
              </div>
              <div className="p-5">
                <span className="block font-sans text-[10px] font-bold text-ndfm-gold/60 uppercase tracking-wider mb-1">{s.year}</span>
                <h3 className="font-serif font-bold text-white text-[18px] mb-2">{s.title}</h3>
                <p className="font-serif text-white/50 text-[13px] leading-relaxed mb-4">{s.description}</p>
                <a href="https://www.youtube.com/@naciondefe" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                  <Play size={12} /> Ver Serie
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}