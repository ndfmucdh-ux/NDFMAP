import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play } from "lucide-react";

const VIDEOS = [
  { title: "Mi vida fue restaurada", persona: "María González", thumbnail: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80", duracion: "4 min" },
  { title: "Encontré mi identidad", persona: "Carlos Ruiz", thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", duracion: "6 min" },
  { title: "Dios restauró mi matrimonio", persona: "Familia López", thumbnail: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80", duracion: "8 min" },
  { title: "Del dolor a la esperanza", persona: "Ana Torres", thumbnail: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", duracion: "5 min" },
];

export default function TestimoniosMultimedia() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">TESTIMONIOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Testimonios en Video</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Historias de vida transformadas por el poder de Dios.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {VIDEOS.map(v => (
            <div key={v.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300 cursor-pointer">
              <div className="relative h-[160px] overflow-hidden">
                <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                <div className="absolute inset-0 bg-[rgba(15,13,11,0.5)] flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play size={18} className="text-ndfm-dark ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] px-2 py-0.5 rounded-full">{v.duracion}</span>
              </div>
              <div className="p-4">
                <h4 className="font-serif font-bold text-white text-[14px] mb-1">{v.title}</h4>
                <p className="font-sans text-[11px] text-ndfm-gold">{v.persona}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}