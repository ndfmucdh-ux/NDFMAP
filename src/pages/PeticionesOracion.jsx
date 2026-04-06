import { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";

export default function PeticionesOracion() {
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", tipo: "", peticion: "", privada: false });
  const [submitted, setSubmitted] = useState(false);

  const handle = (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <div className="relative pt-[72px]">
        <div className="relative py-20 px-6 lg:px-20 overflow-hidden bg-[#1A1714]">
          <div className="absolute inset-0 opacity-10">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10 max-w-[1200px] mx-auto">
            <BackButton />
            <div className="text-center mt-8 max-w-[700px] mx-auto">
              <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ORACIÓN</span>
              <h1 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(32px,5vw,56px)" }}>
                Peticiones de Oración
              </h1>
              <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-6" />
              <p className="font-serif text-white/65 text-[17px] leading-[1.85]">
                No estás solo/a. Nuestro equipo de intercesión está aquí para orar contigo y por ti.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="py-16 px-6 lg:px-20">
        <div className="max-w-[900px] mx-auto grid lg:grid-cols-[1fr_1.5fr] gap-12">

          {/* Left: Info */}
          <div>
            <h2 className="font-serif font-bold text-white text-[26px] mb-4">¿Cómo Podemos Orar por Ti?</h2>
            <div className="w-8 h-0.5 bg-ndfm-gold mb-6" />
            <p className="font-serif text-white/60 text-[15px] leading-[1.85] mb-8">
              El Padre escucha cada oración. Nuestro equipo recibirá tu petición con amor y confidencialidad, comprometidos a interceder por ti.
            </p>

            <div className="space-y-4 mb-8">
              {[
                { icon: "🙏", title: "Equipo de Intercesión", text: "Un grupo dedicado ora por cada petición recibida." },
                { icon: "🔒", title: "Confidencialidad Total", text: "Tu información es privada y tratada con respeto." },
                { icon: "💌", title: "Seguimiento Pastoral", text: "Si lo deseas, un líder puede contactarte para orar juntos." },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-xl">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <p className="font-sans font-bold text-white text-[14px] mb-1">{item.title}</p>
                    <p className="font-serif text-white/50 text-[13px]">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-5">
              <p className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-2">Llamada de Oración</p>
              <p className="font-serif text-white/60 text-[14px] leading-relaxed mb-2">¿Prefieres orar en persona o por teléfono?</p>
              <a href="tel:+16168182870" className="font-sans font-bold text-ndfm-gold text-[15px] hover:text-ndfm-gold-light transition-colors">
                (+1) 616.818-2870
              </a>
            </div>
          </div>

          {/* Right: Form */}
          <div>
            {submitted ? (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-12 text-center">
                <div className="text-6xl mb-5">🙏</div>
                <h3 className="font-serif font-bold text-white text-[24px] mb-3">¡Petición Recibida!</h3>
                <p className="font-serif text-white/60 text-[15px] leading-relaxed mb-6">
                  Nuestro equipo de intercesión orará por ti. El Padre te escucha y nosotros estamos contigo.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ nombre: "", email: "", telefono: "", tipo: "", peticion: "", privada: false }); }}
                  className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-7 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all duration-200"
                >
                  Enviar Otra Petición
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 shadow-md border-2 border-[rgba(209,171,92,0.35)]">
                <h3 className="font-serif font-bold text-ndfm-dark text-[22px] mb-6">Formulario de Petición</h3>
                <form onSubmit={submit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      name="nombre" value={form.nombre} onChange={handle} required
                      placeholder="Tu Nombre"
                      className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all"
                    />
                    <input
                      name="telefono" value={form.telefono} onChange={handle}
                      placeholder="Teléfono (opcional)"
                      className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all"
                    />
                  </div>
                  <input
                    name="email" type="email" value={form.email} onChange={handle}
                    placeholder="Correo Electrónico (opcional)"
                    className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all"
                  />
                  <select
                    name="tipo" value={form.tipo} onChange={handle}
                    className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all bg-white"
                  >
                    <option value="">Tipo de petición...</option>
                    <option>Salud y Sanidad</option>
                    <option>Familia y Matrimonio</option>
                    <option>Finanzas y Trabajo</option>
                    <option>Salvación de un Ser Querido</option>
                    <option>Paz y Dirección</option>
                    <option>Otro</option>
                  </select>
                  <textarea
                    name="peticion" value={form.peticion} onChange={handle} required
                    placeholder="Comparte tu petición aquí... El Padre te escucha."
                    rows={5}
                    className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all resize-none"
                  />
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox" name="privada" checked={form.privada} onChange={handle}
                      className="w-4 h-4 accent-ndfm-gold"
                    />
                    <span className="font-sans text-[13px] text-ndfm-gray">Mantener esta petición en privado (solo el pastor la verá)</span>
                  </label>
                  <button
                    type="submit"
                    disabled={!form.peticion.trim()}
                    className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] active:scale-[0.97] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Enviar Mi Petición 🙏
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}