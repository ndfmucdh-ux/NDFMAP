import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Play, Radio, Youtube } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";

export default function SistemaTransmision() {
  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="En Vivo" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="sistema-transmision"
          icon={Radio}
          defaultTag="EN VIVO / TRANSMISIÓN"
          defaultTitle="En Vivo"
          defaultSubtitle="Conéctate a nuestros servicios en vivo desde cualquier lugar del mundo."
          defaultImage="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80"
        />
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