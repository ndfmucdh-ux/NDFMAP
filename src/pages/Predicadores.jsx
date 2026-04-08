import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play } from "lucide-react";

const PREACHERS = [
  { name: "Pastor Principal", role: "Pastor Senior — NDFM", bio: "Fundador y pastor principal de Nación de Fe Michigan. Con más de 15 años de ministerio, su enfoque es la paternidad espiritual y el discipulado.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80", messages: 42 },
  { name: "Pastora", role: "Pastora de Mujeres", bio: "Líder del ministerio Hijas del Rey. Apasionada por ver a las mujeres caminar en su identidad y propósito en Dios.", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=400&q=80", messages: 18 },
  { name: "Líder de Jóvenes", role: "Director de YouthVerse", bio: "Mentor de la próxima generación. Su corazón es ver a los jóvenes encontrar identidad en el Padre.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80", messages: 12 },
];

export default function Predicadores() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">LIDERAZGO</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Predicadores</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Conoce a los líderes que comparten la Palabra en NDFM.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-3 gap-8">
          {PREACHERS.map(p => (
            <div key={p.name} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden text-center group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300">
              <div className="relative h-[220px] overflow-hidden">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="font-serif font-bold text-white text-[19px] mb-1">{p.name}</h3>
                <p className="font-sans text-ndfm-gold text-[12px] font-semibold mb-3">{p.role}</p>
                <p className="font-serif text-white/55 text-[13px] leading-relaxed mb-4">{p.bio}</p>
                <a href="/blog-predicaciones" className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                  <Play size={12} /> {p.messages} mensajes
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