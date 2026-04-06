import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";

const pillars = [
  { icon: "🔥", title: "Identidad", text: "Descubriendo quiénes somos en el Padre antes de seguir el mundo." },
  { icon: "⚡", title: "Propósito", text: "Cada joven tiene un llamado único que el cielo puso en ellos." },
  { icon: "🤝", title: "Comunidad", text: "Amigos que te empujan hacia arriba, no hacia abajo." },
  { icon: "📡", title: "Impacto", text: "Jóvenes que irrumpen en su generación con fe y liderazgo." },
];

export default function YouthVerse() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative min-h-[65vh] flex items-center justify-center overflow-hidden pt-20">
        <img
          src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80"
          alt="YouthVerse"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.9)] to-[rgba(15,13,11,0.7)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5 animate-pulse">
              MINISTERIO DE JÓVENES
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(44px,8vw,80px)", lineHeight: 1.0 }}>
              YouthVerse
            </h1>
            <p className="font-serif italic text-ndfm-gold text-[19px] mb-4">
              "No dejes que nadie te menosprecie por ser joven." — 1 Tim. 4:12
            </p>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
            <p className="font-serif text-white/70 text-[17px] leading-[1.8] mb-8">
              Un movimiento de jóvenes apasionados, conectados al Padre, listos para impactar su generación.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={() => window.location.href = '/calendario'}
                className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-7 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
              >
                Ver Próximos Eventos →
              </button>
              <button className="bg-transparent text-ndfm-gold border border-[rgba(209,171,92,0.6)] font-sans font-bold text-[14px] px-7 py-3.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all duration-200">
                Conectarme al Grupo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-14">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">NUESTRA VISIÓN</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>
              Cuatro Pilares del Movimiento
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((p, i) => (
              <div
                key={i}
                className={`bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-7 text-center hover:border-[rgba(209,171,92,0.5)] hover:shadow-[0_0_40px_rgba(209,171,92,0.15)] transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="text-4xl mb-4">{p.icon}</div>
                <h4 className="font-serif font-bold text-ndfm-gold text-[18px] mb-2">{p.title}</h4>
                <p className="font-serif text-white/55 text-[14px] leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meeting info */}
      <section className="py-20 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[900px] mx-auto grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">REUNIONES</span>
            <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(26px,4vw,38px)" }}>
              Únete Cada Viernes
            </h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
            <p className="font-serif text-white/65 text-[16px] leading-[1.8] mb-6">
              Los viernes son nuestro tiempo especial donde los jóvenes se encuentran para adorar, aprender, reír y crecer juntos en el Padre.
            </p>
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-5">
              <div className="flex justify-between items-center mb-3 pb-3 border-b border-white/5">
                <span className="font-sans font-bold text-white text-[14px]">Viernes</span>
                <span className="font-sans font-bold text-ndfm-gold text-[14px]">7:30 PM</span>
              </div>
              <p className="font-sans text-[13px] text-white/50">📍 1601 Galbraith Ave SE Ste 304, Grand Rapids, MI</p>
            </div>
          </div>
          <div className="relative h-[320px] rounded-2xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80"
              alt="YouthVerse reunión"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.6)] to-transparent" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}