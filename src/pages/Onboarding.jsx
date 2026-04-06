import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const steps = [
  { num: 1, icon: "👋", title: "Bienvenida", desc: "Conoce quiénes somos, nuestra visión y el corazón de NDFM-UCDH." },
  { num: 2, icon: "📖", title: "La Palabra", desc: "Una introducción a nuestra base doctrinal: Diseño, Paternidad, Reino y Gobierno." },
  { num: 3, icon: "👥", title: "Comunidad", desc: "Descubre los ministerios y Casas de Vida donde puedes conectarte." },
  { num: 4, icon: "🙏", title: "Compromiso", desc: "Da tu siguiente paso de fe: bautismo, membresía o servicio." },
];

const faqs = [
  { q: "¿Necesito ser cristiano para asistir?", a: "No. Todos son bienvenidos en NDFM, sin importar en qué punto de su jornada espiritual se encuentren." },
  { q: "¿Qué debo usar para los servicios?", a: "Ven como eres. Lo importante es tu corazón, no tu ropa." },
  { q: "¿Hay programas para mis hijos?", a: "Sí. SuperKids atiende a niños de 0 a 12 años en simultáneo con el servicio de adultos." },
  { q: "¿Con qué frecuencia debo asistir para ser miembro?", a: "No hay un requisito de asistencia para visitarnos. La membresía formal se trabaja a través de nuestro proceso de discipulado." },
];

export default function Onboarding() {
  const [openFaq, setOpenFaq] = useState(null);
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", como: "" });
  const [submitted, setSubmitted] = useState(false);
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
      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1600&q=80" alt="Bienvenida" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[700px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              NUEVOS EN NDFM
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Tu Nuevo Comienzo Empieza Aquí
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Bienvenido a NDFM-UCDH. Hay un lugar preparado para ti. Queremos que te sientas en casa desde el primer momento.
            </p>
          </div>
        </div>
      </section>

      {/* Process steps */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center mb-12">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">TU PROCESO</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>El Camino del Nuevo Creyente</h2>
          </div>
          <div className="relative">
            {/* Connector line */}
            <div className="hidden lg:block absolute top-8 left-[calc(12.5%)] right-[calc(12.5%)] h-0.5 bg-gradient-to-r from-transparent via-[rgba(209,171,92,0.4)] to-transparent" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((s, i) => (
                <div
                  key={i}
                  className={`text-center transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
                  <div className="w-16 h-16 rounded-full bg-ndfm-gold flex items-center justify-center text-2xl mx-auto mb-4 shadow-gold">
                    {s.icon}
                  </div>
                  <span className="block font-sans text-[10px] font-bold text-ndfm-gold tracking-widest uppercase mb-1">PASO {s.num}</span>
                  <h4 className="font-serif font-bold text-white text-[17px] mb-2">{s.title}</h4>
                  <p className="font-serif text-white/55 text-[13px] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What to expect */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1000px] mx-auto grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">¿QUÉ ESPERAR?</span>
            <h2 className="font-serif font-bold text-white mb-4" style={{ fontSize: "clamp(24px,3.5vw,36px)" }}>
              Tu Primera Visita
            </h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
            <div className="space-y-4">
              {[
                { icon: "🎵", text: "Adoración contemporánea en vivo que toca el corazón" },
                { icon: "📖", text: "Mensaje bíblico práctico y accesible para toda la familia" },
                { icon: "☕", text: "Café y conversación después del servicio" },
                { icon: "👶", text: "SuperKids para niños 0–12 en simultáneo" },
                { icon: "⏱️", text: "Servicio de aproximadamente 90 minutos" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  <p className="font-serif text-white/70 text-[15px]">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-7">
            {submitted ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Nos vemos Pronto!</h3>
                <p className="font-serif text-white/60 text-[15px] leading-relaxed">Te enviaremos información antes de tu visita. ¡Bienvenido a la familia!</p>
              </div>
            ) : (
              <>
                <h3 className="font-serif font-bold text-white text-[20px] mb-5">Registra Tu Primera Visita</h3>
                <div className="space-y-3">
                  <input placeholder="Tu nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <input placeholder="Correo electrónico" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <input placeholder="Teléfono (opcional)" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <select value={form.como} onChange={(e) => setForm({ ...form, como: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                    <option value="">¿Cómo nos conociste?</option>
                    {["Un amigo", "Redes Sociales", "Google", "Pasé por aquí", "Otro"].map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <button
                    onClick={() => form.nombre && form.email && setSubmitted(true)}
                    className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200"
                  >
                    Confirmar Mi Visita →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[700px] mx-auto">
          <div className="text-center mb-10">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">PREGUNTAS FRECUENTES</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(24px,3.5vw,36px)" }}>¿Tienes Preguntas?</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left"
                >
                  <span className="font-serif font-semibold text-white text-[15px]">{faq.q}</span>
                  <span className={`text-ndfm-gold transition-transform duration-200 ml-4 flex-shrink-0 ${openFaq === i ? "rotate-180" : ""}`}>▼</span>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${openFaq === i ? "max-h-40" : "max-h-0"}`}>
                  <p className="px-6 pb-5 font-serif text-white/60 text-[14px] leading-relaxed">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}