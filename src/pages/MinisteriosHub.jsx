import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";

const MINISTERIOS = [
  { label: "SuperKids", desc: "Ministerio infantil (2–12 años)", href: "/superkids", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { label: "YouthVerse", desc: "Ministerio juvenil", href: "/youthverse", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { label: "Hijas del Rey", desc: "Ministerio de mujeres", href: "/hijas-del-rey", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80" },
  { label: "Hijos del Rey", desc: "Ministerio de hombres", href: "/hijos-del-rey", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { label: "Matrimonios de Influencia", desc: "Ministerio de parejas", href: "/matrimonios", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
  { label: "Voluntarios", desc: "Sirve en la casa de Dios", href: "/voluntarios", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
];

export default function MinisteriosHub() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MINISTERIOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Hub de Ministerios</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Cada ministerio es un espacio donde encontrarás familia, propósito y crecimiento.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MINISTERIOS.map(m => (
            <Link key={m.label} to={m.href} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300">
              <div className="relative h-[180px] overflow-hidden">
                <img src={m.image} alt={m.label} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.5)]" />
              </div>
              <div className="p-5">
                <h3 className="font-serif font-bold text-white text-[18px] mb-1">{m.label}</h3>
                <p className="font-serif text-white/50 text-[13px] mb-3">{m.desc}</p>
                <span className="font-sans text-[12px] font-semibold text-ndfm-gold">Explorar →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}