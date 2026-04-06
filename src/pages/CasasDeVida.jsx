import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const groups = [
  { id: 1, name: "Casa de Vida — Grand Rapids Norte", leader: "Roberto y Daniela Flores", day: "Lunes", time: "7:00 PM", size: "8–12 personas", area: "Grand Rapids Norte", focus: "Discipulado e Identidad", open: true },
  { id: 2, name: "Casa de Vida — Kentwood", leader: "Carlos y Ana Jiménez", day: "Martes", time: "7:30 PM", size: "6–10 personas", area: "Kentwood", focus: "Familia y Matrimonios", open: true },
  { id: 3, name: "Casa de Vida — Wyoming", leader: "Miguel Torres", day: "Miércoles", time: "6:30 PM", size: "10–15 personas", area: "Wyoming", focus: "Hombres del Reino", open: false },
  { id: 4, name: "Casa de Vida — Jóvenes", leader: "José Morales", day: "Jueves", time: "7:00 PM", size: "8–12 personas", area: "Centro Grand Rapids", focus: "YouthVerse en Casa", open: true },
];

const values = [
  { icon: "🏠", title: "La Casa como Templo", text: "El hogar es el primer lugar donde el Reino se establece y se enseña." },
  { icon: "📖", title: "Discipulado Profundo", text: "No grupos de estudio — grupos de transformación donde la Palabra toma vida." },
  { icon: "🤝", title: "Rendición de Cuentas", text: "Crecemos más rápido cuando hay alguien a nuestro lado que conoce nuestra historia." },
  { icon: "🌱", title: "Multiplicación", text: "Cada Casa de Vida tiene como misión eventual dar a luz a una nueva Casa de Vida." },
];

export default function CasasDeVida() {
  const [visible, setVisible] = useState(false);
  const [joinForm, setJoinForm] = useState({ nombre: "", email: "", area: "" });
  const [joined, setJoined] = useState(false);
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
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80" alt="Casas de Vida" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              GRUPOS EN CASA
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Casas de Vida
            </h1>
            <p className="font-serif italic text-ndfm-gold text-[18px] mb-4">"Partiendo el pan en las casas, comían juntos con alegría." — Hch 2:46</p>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              El discipulado más profundo ocurre en el contexto del hogar. Encuentra tu Casa de Vida y crece en comunidad genuina.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[1100px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v, i) => (
              <div
                key={i}
                className={`bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-center hover:border-[rgba(209,171,92,0.4)] transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="text-3xl mb-3">{v.icon}</div>
                <h4 className="font-serif font-bold text-ndfm-gold text-[16px] mb-2">{v.title}</h4>
                <p className="font-serif text-white/55 text-[13px] leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Groups */}
      <section className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-12">
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">GRUPOS ACTIVOS</span>
            <h2 className="font-serif font-bold text-white" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Encuentra tu Casa</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5 mb-14">
            {groups.map((g, i) => (
              <div key={g.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.4)] transition-all duration-300">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-serif font-bold text-white text-[17px] mb-1">{g.name}</h4>
                    <p className="font-sans text-[12px] text-ndfm-gold">{g.leader}</p>
                  </div>
                  <span className={`font-sans text-[9px] font-bold px-2.5 py-1 rounded-full ${g.open ? "bg-green-900/30 text-green-300 border border-green-700/30" : "bg-white/5 text-white/30 border border-white/10"}`}>
                    {g.open ? "Abierto" : "Lleno"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3 text-[12px] font-sans text-white/50">
                  <span>📅 {g.day} {g.time}</span>
                  <span>👥 {g.size}</span>
                  <span>📍 {g.area}</span>
                  <span>🎯 {g.focus}</span>
                </div>
                {g.open && (
                  <button className="font-sans text-[12px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                    Quiero Unirme →
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Join form */}
          <div className="max-w-[600px] mx-auto bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
            {joined ? (
              <div className="text-center py-6">
                <div className="text-5xl mb-4">🏠</div>
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Petición Enviada!</h3>
                <p className="font-serif text-white/60 text-[15px]">Nos comunicaremos contigo para conectarte con la Casa de Vida más cercana.</p>
              </div>
            ) : (
              <>
                <h3 className="font-serif font-bold text-white text-[22px] mb-5 text-center">Quiero Conectarme a una Casa de Vida</h3>
                <div className="space-y-4">
                  <input placeholder="Tu nombre completo" value={joinForm.nombre} onChange={(e) => setJoinForm({ ...joinForm, nombre: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <input placeholder="Correo electrónico" value={joinForm.email} onChange={(e) => setJoinForm({ ...joinForm, email: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <input placeholder="Tu área o zona (ej. Wyoming, Kentwood)" value={joinForm.area} onChange={(e) => setJoinForm({ ...joinForm, area: e.target.value })} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <button
                    onClick={() => joinForm.nombre && joinForm.email && setJoined(true)}
                    className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200"
                  >
                    Conectarme a una Casa de Vida →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}