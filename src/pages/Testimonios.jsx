import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";

const testimonios = [
  { name: "María González", role: "Ministerio de Mujeres", years: "3 años", quote: "Llegué quebrantada y sin esperanza. NDFM fue el lugar donde el Padre restauró mi familia y me dio un nuevo propósito. Hoy camino con fe.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80", tag: "Restauración" },
  { name: "Carlos Jiménez", role: "YouthVerse", years: "2 años", quote: "Los jóvenes NDFM me enseñaron que la fe no es aburrida. Encontré mis mejores amigos y encontré al Padre al mismo tiempo.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80", tag: "Comunidad" },
  { name: "Roberto y Ana Torres", role: "Matrimonios de Influencia", years: "5 años", quote: "Llegamos como familia sin dirección. Esta iglesia nos dio estructura, comunidad y una fe que ahora transmitimos a nuestros hijos.", avatar: "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=200&q=80", tag: "Familia" },
  { name: "José Ramírez", role: "Hijos del Rey", years: "1 año", quote: "El discipulado en NDFM transformó mi manera de ver al Padre. Entendí que Él tiene un diseño específico para mi vida.", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80", tag: "Discipulado" },
  { name: "Daniela Morales", role: "Hijas del Rey", years: "2 años", quote: "Nunca imaginé que una iglesia me haría sentir tan bienvenida. Desde el primer domingo sentí que era mi hogar espiritual.", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80", tag: "Bienvenida" },
  { name: "Fernando López", role: "SuperKids", years: "4 años", quote: "Mis hijos encontraron un lugar donde amar al Padre es divertido y genuino. El ministerio de niños cambió nuestra familia.", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&q=80", tag: "Familia" },
];

const tagColors = {
  Restauración: "bg-purple-900/30 text-purple-300 border-purple-700/30",
  Comunidad: "bg-blue-900/30 text-blue-300 border-blue-700/30",
  Familia: "bg-green-900/30 text-green-300 border-green-700/30",
  Discipulado: "bg-amber-900/30 text-amber-300 border-amber-700/30",
  Bienvenida: "bg-rose-900/30 text-rose-300 border-rose-700/30",
};

export default function Testimonios() {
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
      <section className="relative py-32 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1600&q=80" alt="Testimonios" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.87)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto px-6">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              DIRECTORIO DE TESTIMONIOS
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.08 }}>
              Vidas que el Padre Transformó
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Cada testimonio es una evidencia del poder del Padre. Estas son las historias que inspiran nuestra fe.
            </p>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section ref={ref} className="py-20 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonios.map((t, i) => (
            <div
              key={i}
              className={`bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-7 hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_0_30px_rgba(209,171,92,0.1)] transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-11 h-11 rounded-full object-cover ring-2 ring-ndfm-gold" />
                  <div>
                    <p className="font-sans font-bold text-white text-[14px]">{t.name}</p>
                    <p className="font-sans text-[11px] text-ndfm-gray">{t.role}</p>
                  </div>
                </div>
                <span className={`font-sans text-[10px] font-bold px-3 py-1 rounded-full border ${tagColors[t.tag] || "bg-white/10 text-white/50 border-white/10"}`}>
                  {t.tag}
                </span>
              </div>
              <span className="block font-serif font-black text-ndfm-gold mb-3" style={{ fontSize: "50px", lineHeight: 0.5 }}>"</span>
              <p className="font-serif italic text-white/70 text-[15px] leading-[1.8]">{t.quote}</p>
              <p className="font-sans text-[11px] text-white/25 mt-4">{t.years} en NDFM</p>
            </div>
          ))}
        </div>
      </section>

      {/* Share CTA */}
      <section className="py-16 px-6 bg-ndfm-dark text-center">
        <div className="max-w-[500px] mx-auto">
          <h2 className="font-serif font-bold text-white text-[26px] mb-4">¿Tienes una historia para compartir?</h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
          <p className="font-serif text-white/55 text-[15px] leading-relaxed mb-6">
            Tu testimonio puede cambiar la vida de alguien más. El Padre lo usará.
          </p>
          <a
            href="mailto:naciondefem@ndfmucdh.org?subject=Quiero compartir mi testimonio"
            className="inline-block bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.03] transition-all duration-200"
          >
            Enviar Mi Testimonio →
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}