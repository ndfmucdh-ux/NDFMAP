import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";

const features = [
  { icon: "🎨", title: "Creatividad", text: "Actividades artísticas que expresan la fe de manera divertida y colorida." },
  { icon: "📖", title: "Biblia para Niños", text: "Historias bíblicas contadas de manera emocionante y fácil de entender." },
  { icon: "🎵", title: "Alabanza Infantil", text: "Música especial diseñada para que los niños adoren con todo su corazón." },
  { icon: "🌟", title: "Carácter y Valores", text: "Formación del carácter basada en los principios del Reino." },
];

const ages = [
  { range: "0–2 años", name: "Kingdom Little Heirs", desc: "Cuidado amoroso para los más pequeños herederos del Reino." },
  { range: "3–5 años", name: "Kingdom Wonder Kids", desc: "Juego, amor y primeras historias del Padre." },
  { range: "6–9 años", name: "Kingdom Little Disciples", desc: "Aventuras bíblicas interactivas del Reino." },
  { range: "10–12 años", name: "NextGen Kingdom Jr.", desc: "Desarrollo de identidad y liderazgo para la próxima generación." },
];

export default function SuperKids() {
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
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-20">
        <img
          src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1600&q=80"
          alt="SuperKids"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,13,11,0.88)] to-[rgba(15,13,11,0.72)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MINISTERIO INFANTIL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1.05 }}>SuperKids</h1>
            <p className="font-serif italic text-ndfm-gold text-[18px] mb-4">"Dejad a los niños venir a mí." — Mateo 19:14</p>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
            <p className="font-serif text-white/70 text-[17px] leading-[1.8]">Un ambiente seguro, creativo y lleno del amor del Padre donde los niños descubren su identidad en Cristo.</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-14">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">LO QUE HACEMOS</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>
              Experiencias que Transforman
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-center hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_0_30px_rgba(209,171,92,0.1)] transition-all duration-300"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h4 className="font-serif font-bold text-white text-[17px] mb-2">{f.title}</h4>
                <p className="font-serif text-white/55 text-[13px] leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Age groups */}
      <section className="py-20 px-6 lg:px-20 bg-[#1A1714]">
        <div className="max-w-[900px] mx-auto">
          <div className="text-center mb-12">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">GRUPOS POR EDAD</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Un Espacio para Cada Etapa</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {ages.map((a, i) => (
              <div key={i} className="flex gap-4 items-start bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.4)] transition-all duration-200">
                <div className="w-12 h-12 rounded-full bg-[rgba(209,171,92,0.15)] flex-shrink-0 flex items-center justify-center">
                  <span className="font-sans font-black text-ndfm-gold text-[11px] text-center leading-tight">{a.range}</span>
                </div>
                <div>
                  <h4 className="font-serif font-bold text-white text-[18px] mb-1">{a.name}</h4>
                  <p className="font-serif text-white/55 text-[14px]">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-dark text-center">
        <div className="max-w-[600px] mx-auto">
          <h2 className="font-serif font-bold text-white text-[28px] mb-4">Horario SuperKids</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-8" />
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 mb-8">
            <p className="font-sans font-bold text-ndfm-gold text-[14px] tracking-wider mb-1">DOMINGO</p>
            <p className="font-serif text-white text-[22px] font-bold">10:00 AM</p>
            <p className="font-sans text-white/50 text-[13px] mt-1">Celebración Principal · En simultáneo con el servicio de adultos</p>
          </div>
          <p className="font-sans text-[13px] text-white/50 mb-6">📍 1601 Galbraith Ave SE Ste 304, Grand Rapids, MI</p>
          <button
            onClick={() => window.location.href = '/#visita'}
            className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
          >
            Registrar Mi Visita →
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}