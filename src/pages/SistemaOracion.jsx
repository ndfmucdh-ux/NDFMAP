import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";

const categories = ["Personal", "Familia", "Salud", "Finanzas", "Ministerio", "Nación"];

const publicRequests = [
  { id: 1, cat: "Familia", text: "Oración por restauración de mi matrimonio. Creyendo en el poder del Padre para sanar.", anon: true, prayers: 24, time: "Hace 2 horas" },
  { id: 2, cat: "Salud", text: "Diagnóstico médico difícil. Creyendo que el Padre es el sanador. Gracias por orar.", anon: false, name: "Carlos M.", prayers: 18, time: "Hace 5 horas" },
  { id: 3, cat: "Ministerio", text: "Por nuestras Casas de Vida — que el Padre multiplique el fruto y la unidad.", anon: false, name: "Equipo CdV", prayers: 41, time: "Hace 1 día" },
  { id: 4, cat: "Nación", text: "Intercediendo por las familias hispanas en Michigan. Que el Padre proteja y guíe a cada hogar.", anon: true, prayers: 35, time: "Hace 1 día" },
];

export default function SistemaOracion() {
  const [form, setForm] = useState({ peticion: "", categoria: "Personal", anonimo: false, nombre: "" });
  const [submitted, setSubmitted] = useState(false);
  const [prayedFor, setPrayedFor] = useState({});
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80" alt="Oración" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.92)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              SISTEMA DIGITAL DE ORACIÓN
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Juntos en Oración
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Comparte tu petición y el cuerpo de Cristo ora contigo. Nadie lleva una carga solo.
            </p>
          </div>
        </div>
      </section>

      {/* Main */}
      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-darker">
        <div className="max-w-[1100px] mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-10">

          {/* Submit form */}
          <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ENVIAR PETICIÓN</span>
            <h2 className="font-serif font-bold text-white text-[26px] mb-2">¿Cómo Podemos Orar por Ti?</h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-7" />

            {submitted ? (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.25)] rounded-2xl p-10 text-center">
                <div className="text-5xl mb-4">🙏</div>
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Petición Recibida!</h3>
                <p className="font-serif text-white/60 text-[15px] leading-relaxed">El cuerpo de Cristo ya está orando por ti. El Padre escucha.</p>
                <button onClick={() => setSubmitted(false)} className="mt-6 font-sans text-[13px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">
                  Enviar otra petición →
                </button>
              </div>
            ) : (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-7">
                <div className="mb-4">
                  <label className="block font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-2">Categoría</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setForm({ ...form, categoria: cat })}
                        className={`font-sans text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all duration-200 ${
                          form.categoria === cat
                            ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                            : "bg-white/5 text-white/50 border-white/15 hover:border-ndfm-gold/40"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {!form.anonimo && (
                  <input
                    name="nombre"
                    value={form.nombre}
                    onChange={handle}
                    placeholder="Tu nombre (opcional)"
                    className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.1)] transition-all mb-4"
                  />
                )}

                <textarea
                  name="peticion"
                  value={form.peticion}
                  onChange={handle}
                  placeholder="Escribe tu petición de oración..."
                  rows={5}
                  className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.1)] transition-all resize-none mb-4"
                />

                <label className="flex items-center gap-3 mb-6 cursor-pointer">
                  <input type="checkbox" name="anonimo" checked={form.anonimo} onChange={handle} className="w-4 h-4 accent-ndfm-gold" />
                  <span className="font-sans text-[13px] text-white/55">Mantener anónimo</span>
                </label>

                <button
                  onClick={() => form.peticion.trim() && setSubmitted(true)}
                  disabled={!form.peticion.trim()}
                  className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                >
                  Enviar Petición 🙏
                </button>
              </div>
            )}
          </div>

          {/* Public wall */}
          <div className={`transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">MURO DE ORACIÓN</span>
            <h2 className="font-serif font-bold text-white text-[26px] mb-2">Orando Juntos</h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-7" />

            <div className="space-y-4">
              {publicRequests.map((req) => (
                <div key={req.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-5 hover:border-[rgba(209,171,92,0.35)] transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-[rgba(209,171,92,0.15)] flex items-center justify-center text-sm">🙏</span>
                      <div>
                        <p className="font-sans font-bold text-white text-[13px]">{req.anon ? "Anónimo" : req.name}</p>
                        <p className="font-sans text-[10px] text-white/30">{req.time}</p>
                      </div>
                    </div>
                    <span className="font-sans text-[9px] font-bold text-ndfm-gold border border-[rgba(209,171,92,0.3)] px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {req.cat}
                    </span>
                  </div>
                  <p className="font-serif text-white/65 text-[14px] leading-relaxed mb-4">{req.text}</p>
                  <button
                    onClick={() => setPrayedFor({ ...prayedFor, [req.id]: true })}
                    className={`flex items-center gap-2 font-sans text-[12px] font-semibold transition-all duration-200 ${
                      prayedFor[req.id]
                        ? "text-ndfm-gold"
                        : "text-white/40 hover:text-ndfm-gold"
                    }`}
                  >
                    🙏 {prayedFor[req.id] ? "¡Orando!" : "Orar"} · {req.prayers + (prayedFor[req.id] ? 1 : 0)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}