import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";

const values = [
  { icon: "👑", title: "Identidad Real", text: "Somos hijas del Rey del universo. Nuestra identidad no viene del mundo sino del Padre." },
  { icon: "👑", title: "Fortaleza del Reino", text: "La verdadera fuerza de una mujer viene de su posición como hija del Rey — no del mundo, sino del trono del Padre." },
  { icon: "🌿", title: "Comunidad Genuina", text: "Hermandad real, sin máscaras. Mujeres que se cuidan y se levantan mutuamente." },
  { icon: "🔥", title: "Llamado y Propósito", text: "Descubriendo el diseño del Padre para cada mujer en esta generación." },
];

export default function HijasDelRey() {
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
        <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1600&q=80" alt="Hijas del Rey" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.9)] to-[rgba(15,13,11,0.7)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MINISTERIO DE MUJERES</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1.05 }}>Hijas del Rey</h1>
            <p className="font-serif italic text-ndfm-gold text-[18px] mb-4">"Es engañosa la gracia y vana la hermosura; la mujer que teme al Padre, ésa será alabada." — Prov. 31:30</p>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
            <p className="font-serif text-white/70 text-[17px] leading-[1.8]">Mujeres que conocen su valor, caminan en su propósito y transforman cada espacio que pisan.</p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-14">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">NUESTROS PILARES</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Lo Que Nos Define</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((v, i) => (
              <div
                key={i}
                className={`flex gap-5 items-start bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-7 hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_0_30px_rgba(209,171,92,0.1)] transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-full bg-[rgba(209,171,92,0.15)] flex-shrink-0 flex items-center justify-center text-2xl">
                  {v.icon}
                </div>
                <div>
                  <h4 className="font-serif font-bold text-ndfm-gold text-[18px] mb-2">{v.title}</h4>
                  <p className="font-serif text-white/60 text-[14px] leading-relaxed">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 lg:px-20 bg-ndfm-dark text-center">
        <div className="max-w-[600px] mx-auto">
          <h2 className="font-serif font-bold text-white text-[28px] mb-4">Únete al Ministerio</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
          <p className="font-serif text-white/60 text-[16px] leading-relaxed mb-8">
            Cada mujer tiene un lugar en esta familia. No importa en qué punto de tu jornada te encuentres, hay un asiento reservado para ti.
          </p>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 mb-8">
            <p className="font-sans font-bold text-ndfm-gold tracking-wider mb-1">REUNIONES</p>
            <p className="font-serif text-white text-[18px]">Domingos · 10:00 AM</p>
            <p className="font-sans text-white/50 text-[13px] mt-1">1601 Galbraith Ave SE Ste 304, Grand Rapids, MI</p>
            <p className="font-sans text-white/50 text-[13px]">📧 naciondefem@ndfmucdh.org</p>
          </div>
          <button
            onClick={() => window.location.href = '/#visita'}
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
          >
            Quiero Conectarme →
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}