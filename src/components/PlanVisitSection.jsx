import { useState } from "react";

const schedule = [
  { day: "Domingo", time: "10:00 AM", label: "Celebración Principal" },
  { day: "Jueves", time: "7:00 PM", label: "Discipulado Dimensiones" },
  { day: "Viernes", time: "7:30 PM", label: "YouthVerse" },
];

const howOptions = ["Redes Sociales", "Un Amigo / Familiar", "Google", "Pasé por aquí", "Otro"];

export default function PlanVisitSection() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ nombre: "", apellido: "", email: "", telefono: "", como: "" });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="visita" className="bg-ndfm-cream py-20 px-6 lg:px-20">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-14">
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">VISÍTANOS</span>
          <h2 className="font-serif font-bold text-ndfm-dark mb-3" style={{ fontSize: "clamp(28px,4vw,42px)" }}>
            Hay un Lugar para Ti
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-4" />
          <p className="font-serif text-ndfm-gray max-w-[560px] mx-auto text-[16px] leading-[1.8]">
            Sabemos que visitar una iglesia nueva puede ser intimidante. Estamos aquí para hacerlo fácil y acogedor para ti.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Info card */}
          <div className="bg-white rounded-2xl p-8 shadow-md border border-[rgba(224,214,194,0.6)]">
            <h3 className="font-serif font-bold text-ndfm-dark text-[22px] mb-4">¿Qué Esperar?</h3>
            <p className="font-serif text-ndfm-gray text-[15px] leading-[1.8] mb-6">
              Nuestros servicios son vibrantes, cálidos y accesibles para toda la familia. Encontrarás música de adoración en vivo, un mensaje bíblico práctico, y una comunidad que te recibirá con los brazos abiertos. Dura aproximadamente 90 minutos.
            </p>
            <div className="border-t border-[rgba(224,214,194,0.6)] pt-6 mb-6">
              <h4 className="font-sans text-[11px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-4">Horarios</h4>
              {schedule.map((s) => (
                <div key={s.day} className="flex items-center justify-between py-3 border-b border-[rgba(224,214,194,0.5)] last:border-0">
                  <span className="font-sans font-semibold text-ndfm-dark text-[14px]">{s.day}</span>
                  <div className="text-right">
                    <span className="block font-sans font-bold text-ndfm-gold text-[13px]">{s.time}</span>
                    <span className="font-sans text-[11px] text-ndfm-gray">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-ndfm-cream rounded-xl p-4">
              <p className="font-sans text-[12px] font-bold text-ndfm-gray uppercase tracking-wider mb-1">Dirección</p>
              <p className="font-serif text-ndfm-dark text-[14px] leading-relaxed">1601 Galbraith Ave SE Ste 304<br />Grand Rapids, MI</p>
              <a href="tel:+16168182870" className="block mt-2 font-sans text-[13px] text-ndfm-gold font-semibold hover:underline">
                (+1) 616.818-2870
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl p-8 shadow-md border-2 border-[rgba(209,171,92,0.35)]">
            {submitted ? (
              <div className="text-center py-10">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="font-serif font-bold text-ndfm-dark text-[22px] mb-2">¡Visita Confirmada!</h3>
                <p className="font-serif text-ndfm-gray text-[15px] leading-relaxed">Nos comunicaremos contigo antes de tu primera visita. ¡Nos alegra que vengas!</p>
              </div>
            ) : (
              <>
                <h3 className="font-serif font-bold text-ndfm-dark text-[22px] mb-6">Registra Tu Visita</h3>
                <form onSubmit={submit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input name="nombre" value={form.nombre} onChange={handle} required placeholder="Nombre" className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all" />
                    <input name="apellido" value={form.apellido} onChange={handle} required placeholder="Apellido" className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all" />
                  </div>
                  <input name="email" type="email" value={form.email} onChange={handle} required placeholder="Correo Electrónico" className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all" />
                  <input name="telefono" value={form.telefono} onChange={handle} placeholder="Teléfono" className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all" />
                  <select name="como" value={form.como} onChange={handle} className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all bg-white">
                    <option value="">¿Cómo nos conociste?</option>
                    {howOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <button type="submit" className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] active:scale-[0.97] transition-all duration-200">
                    Confirmar Mi Visita →
                  </button>
                  <p className="text-center font-sans text-[12px] text-ndfm-gray">Nos comunicaremos contigo antes de tu primera visita.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}