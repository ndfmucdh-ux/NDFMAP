import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { X } from "lucide-react";

const PHOTOS = [
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
  "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80",
  "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80",
  "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80",
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=700&q=80",
];

export default function Galeria() {
  const [lightbox, setLightbox] = useState(null);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">GALERÍA</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Galería y Media</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Momentos de fe, comunidad y la presencia de Dios en nuestra iglesia.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {PHOTOS.map((src, i) => (
            <div key={i} className="break-inside-avoid cursor-pointer overflow-hidden rounded-2xl group" onClick={() => setLightbox(src)}>
              <img src={src} alt={`Foto ${i + 1}`} className="w-full h-auto object-cover group-hover:scale-[1.04] transition-transform duration-500 rounded-2xl" />
            </div>
          ))}
        </div>
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.95)] flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"><X size={20} /></button>
          <img src={lightbox} alt="Foto" className="max-w-full max-h-[90vh] object-contain rounded-2xl" onClick={e => e.stopPropagation()} />
        </div>
      )}
      <Footer />
    </div>
  );
}