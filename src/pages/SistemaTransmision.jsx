import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, Radio, Youtube } from "lucide-react";

export default function SistemaTransmision() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80" alt="Iglesia" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(15,13,11,0.85)] to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8 transition-all duration-700 opacity-100 translate-y-0">
            <div className="flex items-center justify-center gap-2 mb-5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
              <span className="font-sans text-[10px] font-bold tracking-[3px] text-red-400 uppercase">EN VIVO / TRANSMISIÓN</span>
            </div>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1 }}>En Vivo</h1>
            <div className="w-12 h-1 bg-red-500 mx-auto mb-6 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
            <p className="font-serif text-white/70 text-[18px] md:text-[20px] leading-relaxed">Conéctate a nuestros servicios en vivo desde cualquier lugar del mundo.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto">
        {/* Embedded YouTube */}
        <div className="aspect-video w-full bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl overflow-hidden mb-12">
          <iframe
            src="https://www.youtube.com/embed/live_stream?channel=UCWmX9M_YVJoHHhEfbGdMvkQ"
            title="NDFM En Vivo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Radio, title: "Domingos", desc: "Servicio principal en vivo a las 11:00 AM" },
            { icon: Play, title: "Miércoles", desc: "Estudio bíblico en vivo a las 7:00 PM" },
            { icon: Youtube, title: "YouTube", desc: "Todos los mensajes disponibles en nuestro canal." },
          ].map(item => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-center">
                <Icon size={28} className="text-ndfm-gold mx-auto mb-3" />
                <h3 className="font-serif font-bold text-white text-[17px] mb-2">{item.title}</h3>
                <p className="font-serif text-white/55 text-[13px]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <a href="https://www.youtube.com/@naciondefe" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-red-600 text-white font-sans font-bold text-[13px] px-8 py-3 rounded-full hover:bg-red-500 transition-all shadow-lg">
            <Youtube size={16} /> Ver en YouTube
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}