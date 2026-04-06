import { useState } from "react";

const socials = [
  { icon: "📘", label: "Facebook", handle: "@naciondefe", href: "https://facebook.com/naciondefe" },
  { icon: "📷", label: "Instagram", handle: "@naciondefe", href: "https://instagram.com/naciondefe" },
  { icon: "▶", label: "YouTube", handle: "@naciondefe", href: "https://youtube.com/@naciondefe" },
];

const schedule = [
  { day: "Domingo", time: "10:00 AM", label: "Celebración Principal" },
  { day: "Jueves", time: "7:00 PM", label: "Discipulado Dimensiones" },
  { day: "Viernes", time: "7:30 PM", label: "YouthVerse" },
];

export default function PrayerConnect() {
  const [form, setForm] = useState({ nombre: "", email: "", peticion: "" });
  const [submitted, setSubmitted] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="bg-ndfm-dark py-20 px-6 lg:px-20">
      <div className="max-w-[1100px] mx-auto grid lg:grid-cols-2 gap-12">
        {/* Prayer form */}
        <div>
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">ORACIÓN</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(24px,3.5vw,36px)" }}>
            ¿Cómo Podemos<br />Orar por Ti?
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mb-8" />

          {submitted ? (
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-10 text-center">
              <div className="text-5xl mb-4">🙏</div>
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Recibiremos tu petición!</h3>
              <p className="font-serif text-white/60 text-[15px]">Estamos orando contigo. Gracias por confiar en nosotros.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-7 shadow-md">
              <form onSubmit={submit} className="space-y-4">
                <input name="nombre" value={form.nombre} onChange={handle} placeholder="Tu Nombre" className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all" />
                <input name="email" type="email" value={form.email} onChange={handle} placeholder="Correo Electrónico" className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all" />
                <textarea
                  name="peticion"
                  value={form.peticion}
                  onChange={handle}
                  placeholder="Escribe tu petición..."
                  rows={5}
                  className="w-full px-4 py-3.5 font-serif text-[15px] text-ndfm-dark border border-[rgba(224,214,194,0.8)] rounded-xl focus:outline-none focus:border-ndfm-gold focus:ring-2 focus:ring-[rgba(209,171,92,0.15)] transition-all resize-none"
                />
                <button
                  type="submit"
                  disabled={!form.peticion.trim()}
                  className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] active:scale-[0.97] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                >
                  Enviar Petición ✉
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Connect info */}
        <div>
          <span className="block font-sans text-[10px] font-bold tracking-[3px] text-ndfm-gold uppercase mb-3">CONÉCTATE</span>
          <h2 className="font-serif font-bold text-white mb-3" style={{ fontSize: "clamp(24px,3.5vw,36px)" }}>
            Conéctate con<br />NDFM-UCDH
          </h2>
          <div className="w-8 h-0.5 bg-ndfm-gold mb-8" />

          {/* Socials */}
          <div className="flex flex-col gap-3 mb-8">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-xl px-5 py-4 hover:border-[rgba(209,171,92,0.45)] hover:bg-[rgba(209,171,92,0.04)] transition-all duration-200"
              >
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="font-sans font-bold text-white text-[14px]">{s.label}</p>
                  <p className="font-sans text-[12px] text-ndfm-gray">{s.handle}</p>
                </div>
                <span className="ml-auto text-ndfm-gold font-sans text-[13px]">→</span>
              </a>
            ))}
          </div>

          {/* Schedule */}
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5 mb-5">
            <p className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-3">Horarios</p>
            {schedule.map((s) => (
              <div key={s.day} className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
                <span className="font-sans font-semibold text-white text-[13px]">{s.day}</span>
                <div className="text-right">
                  <span className="block font-sans font-bold text-ndfm-gold text-[12px]">{s.time}</span>
                  <span className="font-sans text-[11px] text-white/40">{s.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="font-sans text-[13px] text-white/50 space-y-1.5">
            <p>📍 1601 Galbraith Ave SE Ste 304, Grand Rapids, MI</p>
            <p>📞 (+1) 616.818-2870</p>
            <p>✉ naciondefem@ndfmucdh.org</p>
          </div>
        </div>
      </div>
    </section>
  );
}