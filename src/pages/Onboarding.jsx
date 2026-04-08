import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { CheckCircle, Send } from "lucide-react";

const STEPS = [
  { num: "01", title: "Visita NDFM", desc: "Ven un domingo y conoce la familia. Sin compromisos, solo ven y siéntate." },
  { num: "02", title: "Clase de Nuevos", desc: "Una sesión especial para conocer la visión, valores y estructura de NDFM." },
  { num: "03", title: "Únete a una Casa de Vida", desc: "Conéctate a un grupo pequeño para crecer en comunidad real." },
  { num: "04", title: "Descubre tu llamado", desc: "Identifica tus dones y comienza a servir en el área que Dios te ha dado." },
];

export default function Onboarding() {
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", mensaje: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!form.nombre || !form.email) return;
    setSent(true);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.8)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">BIENVENIDO</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Nuevos en NDFM</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Estamos felices de que estés aquí. Estos son tus próximos pasos para conectarte a la familia.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto">
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {STEPS.map(s => (
            <div key={s.num} className="flex gap-5 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
              <span className="font-serif font-black text-ndfm-gold/40 text-[36px] leading-none">{s.num}</span>
              <div>
                <h3 className="font-serif font-bold text-white text-[18px] mb-2">{s.title}</h3>
                <p className="font-serif text-white/55 text-[14px] leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
          {sent ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="text-ndfm-gold mx-auto mb-4" />
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Gracias, {form.nombre}!</h3>
              <p className="font-serif text-white/60 text-[15px]">El equipo de bienvenida se pondrá en contacto contigo pronto.</p>
            </div>
          ) : (
            <>
              <h2 className="font-serif font-bold text-white text-[22px] mb-6">Cuéntanos de ti</h2>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre *" className="px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Tu email *" type="email" className="px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                </div>
                <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="Teléfono (opcional)" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <textarea value={form.mensaje} onChange={e => setForm({...form, mensaje: e.target.value})} placeholder="¿Cómo llegaste a NDFM? (opcional)" rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                <button onClick={handleSubmit} disabled={!form.nombre || !form.email} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40">
                  <Send size={14} /> Conectarme
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}