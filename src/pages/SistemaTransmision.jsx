import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Radio, Calendar, Play, Clock, Users, ExternalLink } from "lucide-react";

const schedule = [
  { dia: "Domingo", hora: "10:30 AM", titulo: "Celebración Principal", desc: "Servicio dominical con alabanza, adoración y mensaje de la Palabra.", live: true },
  { dia: "Miércoles", hora: "7:00 PM", titulo: "Noche de la Palabra", desc: "Estudio bíblico interactivo para toda la familia.", live: false },
  { dia: "Viernes", hora: "7:30 PM", titulo: "YouthVerse LIVE", desc: "Reunión de jóvenes transmitida en vivo desde el santuario.", live: false },
];

const pastStreams = [
  { id: 1, title: "Identidad en el Reino — Domingo 30 Mar", speaker: "Pastor Líder", duration: "1h 12min", views: 312, image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&q=80" },
  { id: 2, title: "Fe que Mueve el Cielo — Domingo 23 Mar", speaker: "Pastor Líder", duration: "58 min", views: 248, image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" },
  { id: 3, title: "Noche de Adoración Especial", speaker: "Equipo de Adoración", duration: "1h 30min", views: 410, image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80" },
];

export default function SistemaTransmision() {
  const [isLive] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notified, setNotified] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative min-h-[55vh] flex items-center justify-center overflow-hidden pt-20">
        <img src="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=1600&q=80" alt="Transmisión" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[720px] mx-auto">
            <div className="flex items-center justify-center gap-2 mb-5">
              {isLive ? (
                <span className="flex items-center gap-2 bg-red-600 text-white font-sans text-[11px] font-bold tracking-[2px] uppercase px-4 py-2 rounded-full animate-pulse">
                  <Radio size={12} /> EN VIVO AHORA
                </span>
              ) : (
                <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full">
                  TRANSMISIÓN EN VIVO
                </span>
              )}
            </div>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Vive el Servicio Desde Donde Estés
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              La presencia del Padre no está limitada por la distancia. Únete a la celebración en vivo desde cualquier lugar del mundo.
            </p>
          </div>
        </div>
      </section>

      {/* Live Player */}
      <section className="py-12 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1000px] mx-auto">
          {isLive ? (
            <div className="aspect-video bg-black rounded-3xl overflow-hidden shadow-[0_0_60px_rgba(209,171,92,0.3)] border border-[rgba(209,171,92,0.4)] flex items-center justify-center">
              <iframe
                src="https://www.youtube.com/embed/live_stream?channel=UCxxxxxx&autoplay=1"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="aspect-video bg-ndfm-surface rounded-3xl overflow-hidden border border-[rgba(209,171,92,0.2)] flex flex-col items-center justify-center gap-5">
              <div className="w-20 h-20 rounded-full bg-[rgba(209,171,92,0.12)] border border-[rgba(209,171,92,0.3)] flex items-center justify-center">
                <Radio size={36} className="text-ndfm-gold" />
              </div>
              <div className="text-center">
                <p className="font-serif font-bold text-white text-[22px] mb-2">Sin transmisión activa en este momento</p>
                <p className="font-serif text-white/50 text-[15px]">El próximo servicio en vivo es el <span className="text-ndfm-gold">Domingo a las 10:30 AM</span></p>
              </div>
              {!notified ? (
                <div className="flex gap-3 items-center mt-2">
                  <input
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="Tu correo para notificarte"
                    className="px-4 py-2.5 font-sans text-[13px] text-white bg-white/5 border border-white/15 rounded-full focus:outline-none focus:border-ndfm-gold transition-all w-[260px]"
                  />
                  <button
                    onClick={() => notifyEmail && setNotified(true)}
                    className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold-light transition-all"
                  >
                    Notificarme
                  </button>
                </div>
              ) : (
                <p className="font-sans text-[13px] text-ndfm-gold">¡Listo! Te avisaremos cuando comience el servicio.</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Schedule */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center mb-12">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">PROGRAMACIÓN</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(24px,3.5vw,36px)" }}>Horario de Transmisiones</h2>
          </div>
          <div className="space-y-4">
            {schedule.map((s, i) => (
              <div
                key={i}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-ndfm-surface border rounded-2xl p-6 transition-all duration-300 ${s.live ? "border-[rgba(209,171,92,0.5)] shadow-[0_0_30px_rgba(209,171,92,0.12)]" : "border-[rgba(209,171,92,0.15)] hover:border-[rgba(209,171,92,0.35)]"} ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="flex gap-4 items-start sm:items-center">
                  <div className="w-12 h-12 rounded-xl bg-[rgba(209,171,92,0.12)] flex-shrink-0 flex flex-col items-center justify-center">
                    <Calendar size={18} className="text-ndfm-gold" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-sans font-bold text-white text-[15px]">{s.titulo}</p>
                      {s.live && <span className="font-sans text-[9px] font-bold bg-red-600/80 text-white px-2 py-0.5 rounded-full">EN VIVO</span>}
                    </div>
                    <p className="font-serif text-white/55 text-[13px]">{s.desc}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[12px] font-sans text-ndfm-gold">
                      <span className="flex items-center gap-1"><Clock size={11} />{s.hora}</span>
                      <span>·</span>
                      <span>{s.dia}</span>
                    </div>
                  </div>
                </div>
                <a
                  href="https://youtube.com/@naciondefe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 flex items-center gap-2 font-sans text-[12px] font-bold text-ndfm-gold border border-[rgba(209,171,92,0.4)] px-4 py-2 rounded-full hover:bg-[rgba(209,171,92,0.1)] transition-all"
                >
                  <ExternalLink size={13} /> Ver en YouTube
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Past Streams */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center mb-10">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ARCHIVO</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(22px,3vw,34px)" }}>Transmisiones Anteriores</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-5">
            {pastStreams.map((stream, i) => (
              <div key={stream.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden group cursor-pointer hover:border-[rgba(209,171,92,0.45)] transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 80}ms` }}>
                <div className="relative h-[140px] overflow-hidden">
                  <img src={stream.image} alt={stream.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[rgba(15,13,11,0.55)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-12 h-12 rounded-full bg-ndfm-gold/90 flex items-center justify-center">
                      <Play size={20} className="text-ndfm-dark ml-0.5" />
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-serif font-bold text-white text-[14px] mb-1 leading-tight">{stream.title}</h4>
                  <p className="font-sans text-[11px] text-ndfm-gold mb-2">{stream.speaker}</p>
                  <div className="flex items-center justify-between text-[11px] font-sans text-white/35">
                    <span className="flex items-center gap-1"><Clock size={10} />{stream.duration}</span>
                    <span className="flex items-center gap-1"><Users size={10} />{stream.views} vistas</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <a href="https://youtube.com/@naciondefe" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.45)] font-sans font-bold text-[13px] px-7 py-3 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all duration-200">
              <ExternalLink size={14} /> Ver Canal Completo en YouTube
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}