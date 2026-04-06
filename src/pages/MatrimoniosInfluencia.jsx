import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";

const principles = [
  { icon: "❤️", title: "Amor de Pacto", text: "El matrimonio bíblico no es un contrato sino un pacto — un reflejo del amor del Padre." },
  { icon: "🗣️", title: "Comunicación Sabia", text: "Herramientas prácticas para hablar y escucharse con gracia, madurez y amor genuino." },
  { icon: "🔑", title: "Roles Bíblicos", text: "Entendiendo el diseño del Padre para el hombre y la mujer en el hogar." },
  { icon: "🌱", title: "Legado Familiar", text: "Construyendo un hogar que deje una herencia espiritual a la próxima generación." },
];

export default function MatrimoniosInfluencia() {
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
          alt="Matrimonios"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.92)] to-[rgba(15,13,11,0.75)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              MINISTERIO DE MATRIMONIOS
            </span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(36px,6vw,64px)", lineHeight: 1.05 }}>
              Matrimonios de Influencia
            </h1>
            <p className="font-serif italic text-ndfm-gold text-[18px] mb-4">
              "Lo que el Padre juntó, no lo separe el hombre." — Mateo 19:6
            </p>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
            <p className="font-serif text-white/70 text-[17px] leading-[1.8]">
              Matrimonios fortalecidos en el Padre que no solo sobreviven — sino que brillan e influyen en su entorno.
            </p>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-14">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">NUESTRO ENFOQUE</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Pilares del Matrimonio Bíblico</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {principles.map((p, i) => (
              <div
                key={i}
                className={`bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-center hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_0_30px_rgba(209,171,92,0.1)] transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="text-4xl mb-4">{p.icon}</div>
                <h4 className="font-serif font-bold text-ndfm-gold text-[17px] mb-2">{p.title}</h4>
                <p className="font-serif text-white/55 text-[13px] leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-20 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[800px] mx-auto text-center">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">PROGRAMAS</span>
          <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(26px,4vw,38px)" }}>
            Lo que Ofrecemos
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-10" />
          <div className="grid sm:grid-cols-3 gap-4 mb-10">
            {["Retiro Anual de Matrimonios", "Grupos Pequeños de Parejas", "Consejería Pre-matrimonial"].map((prog, i) => (
              <div key={i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-xl p-5 hover:border-[rgba(209,171,92,0.4)] transition-all duration-200">
                <p className="font-serif font-bold text-white text-[15px]">{prog}</p>
              </div>
            ))}
          </div>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 mb-8">
            <p className="font-sans font-bold text-ndfm-gold tracking-wider mb-1">REUNIONES</p>
            <p className="font-serif text-white text-[18px]">Domingos · 10:00 AM</p>
            <p className="font-sans text-white/50 text-[13px] mt-1">1601 Galbraith Ave SE Ste 304, Grand Rapids, MI</p>
            <p className="font-sans text-white/50 text-[13px]">📧 naciondefem@ndfmucdh.org  · 📞 (+1) 616.818-2870</p>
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