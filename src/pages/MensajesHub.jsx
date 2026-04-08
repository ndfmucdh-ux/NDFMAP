import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Link } from "react-router-dom";
import { Play, BookOpen, Users, Image, Download } from "lucide-react";

const SECTIONS = [
  { icon: Play, label: "Blog de Predicaciones", desc: "Los mensajes más recientes de NDFM.", href: "/blog-predicaciones", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
  { icon: BookOpen, label: "Series de Predicaciones", desc: "Colecciones temáticas de mensajes.", href: "/series-predicaciones", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80" },
  { icon: Users, label: "Predicadores", desc: "Conoce a los líderes que comparten la Palabra.", href: "/predicadores", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { icon: Image, label: "Galería y Media", desc: "Fotos y contenido multimedia de NDFM.", href: "/galeria", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { icon: Download, label: "Centro de Descargas", desc: "Recursos, guías y materiales de estudio.", href: "/descargas", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80" },
];

export default function MensajesHub() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MENSAJES</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Hub de Mensajes</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Accede a toda la enseñanza y contenido de Nación de Fe Michigan.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1100px] mx-auto grid md:grid-cols-2 gap-6">
          {SECTIONS.map(s => {
            const Icon = s.icon;
            return (
              <Link key={s.label} to={s.href} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300">
                <div className="relative h-[180px] overflow-hidden">
                  <img src={s.image} alt={s.label} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.55)] flex items-center justify-center">
                    <Icon size={36} className="text-ndfm-gold/80" />
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-serif font-bold text-white text-[19px] mb-1">{s.label}</h3>
                  <p className="font-serif text-white/50 text-[13px] mb-3">{s.desc}</p>
                  <span className="font-sans text-[12px] font-semibold text-ndfm-gold">Explorar →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
      <Footer />
    </div>
  );
}