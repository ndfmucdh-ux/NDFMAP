import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, Radio, Calendar } from "lucide-react";

const archives = [
  { id: 1, title: "Diseño y Propósito del Padre", speaker: "Pastor Principal", date: "30 Mar 2026", duration: "52 min", thumbnail: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
  { id: 2, title: "Identidad en el Reino", speaker: "Líder de Jóvenes", date: "23 Mar 2026", duration: "48 min", thumbnail: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80" },
  { id: 3, title: "El Gobierno del Hijo", speaker: "Pastor Principal", date: "16 Mar 2026", duration: "55 min", thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { id: 4, title: "Paternidad Espiritual", speaker: "Pastor Principal", date: "9 Mar 2026", duration: "50 min", thumbnail: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
  { id: 5, title: "Casas de Vida — Fundamentos", speaker: "Equipo de Liderazgo", date: "2 Mar 2026", duration: "44 min", thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80" },
  { id: 6, title: "La Nación del Padre", speaker: "Pastor Principal", date: "23 Feb 2026", duration: "58 min", thumbnail: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
];

export default function SistemaTransmision() {
  const YOUTUBE_LIVE = "https://www.youtube.com/@naciondefe/live";

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=1600&q=80" alt="Transmisión" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">EN VIVO Y ARCHIVO</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Transmisión NDFM
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Únete a nuestros servicios en vivo cada domingo a las 10:30 AM o accede al archivo de mensajes.
            </p>
          </div>
        </div>
      </section>

      {/* Live CTA */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[800px] mx-auto">
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-10 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              <span className="font-sans text-[11px] font-bold tracking-[2px] text-red-400 uppercase">En Vivo — Dom 10:30 AM</span>
            </div>
            <h2 className="font-serif font-bold text-white text-[28px] mb-3">Servicio en Directo</h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
            <p className="font-serif text-white/60 text-[16px] leading-relaxed mb-8">
              Cada domingo a las 10:30 AM transmitimos en vivo desde el santuario principal. ¡Únete desde donde estés!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={YOUTUBE_LIVE}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
              >
                <Radio size={18} /> Ver en YouTube →
              </a>
              <div className="flex items-center justify-center gap-2 text-white/40 font-sans text-[13px]">
                <Calendar size={15} />
                Dom · Mié · Vie (Jóvenes)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Archive */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-12">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ARCHIVO</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Mensajes Recientes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {archives.map((item) => (
              <div key={item.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300 cursor-pointer">
                <div className="relative h-[180px] overflow-hidden">
                  <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.5)]" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-14 h-14 rounded-full bg-ndfm-gold/90 flex items-center justify-center shadow-gold">
                      <Play size={22} className="text-ndfm-dark ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 bg-[rgba(15,13,11,0.8)] text-white/70 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full">{item.duration}</span>
                </div>
                <div className="p-5">
                  <h4 className="font-serif font-bold text-white text-[16px] mb-1 leading-tight">{item.title}</h4>
                  <p className="font-sans text-[12px] text-ndfm-gold mb-1">{item.speaker}</p>
                  <p className="font-sans text-[11px] text-white/35">{item.date}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <a
              href={YOUTUBE_LIVE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[rgba(209,171,92,0.4)] text-ndfm-gold font-sans font-semibold text-[13px] px-7 py-3 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all duration-200"
            >
              Ver todos en YouTube →
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}