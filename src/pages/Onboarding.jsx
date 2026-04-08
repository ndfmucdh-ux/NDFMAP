import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { CheckCircle, Send, ArrowRight } from "lucide-react";

const STEPS = [
  { num: "01", title: "Visita NDFM", desc: "Ven un domingo y conoce la familia. Sin compromisos, solo ven y experimenta la presencia de Dios." },
  { num: "02", title: "Clase de Nuevos", desc: "Una sesión íntima para conocer la visión, los valores y el corazón detrás de nuestra casa." },
  { num: "03", title: "Únete a una Casa de Vida", desc: "Conéctate a un grupo pequeño para crecer en fe y construir relaciones verdaderas." },
  { num: "04", title: "Descubre tu Llamado", desc: "Identifica tus dones y comienza a servir en el área que Dios ha preparado para ti." },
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
      
      {/* Hero Section */}
      <div className="relative pt-32 pb-20 px-6 lg:px-20 text-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1800&q=80" alt="" className="w-full h-full object-cover opacity-[0.15]" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark via-[rgba(15,13,11,0.85)] to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto">
          <div className="mb-6"><BackButton /></div>
          <span className="inline-block bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/20 font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-2.5 rounded-full mb-6">NUEVOS EN NDFM</span>
          <h1 className="font-serif font-black text-white mb-6" style={{ fontSize: "clamp(40px,7vw,72px)", lineHeight: 1.05 }}>Bienvenido a<br /><em className="text-ndfm-gold not-italic">Casa</em></h1>
          <p className="font-serif text-white/60 text-[18px] md:text-[20px] leading-relaxed max-w-[600px] mx-auto">
            Estamos felices de que estés aquí. No fuiste diseñado para caminar solo; hay un lugar para ti en esta familia.
          </p>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          
          {/* Steps Timeline */}
          <div>
            <h2 className="font-serif font-bold text-white text-[28px] mb-10">Tus próximos pasos</h2>
            <div className="space-y-8 relative">
              <div className="absolute left-8 top-8 bottom-8 w-px bg-gradient-to-b from-ndfm-gold via-ndfm-gold/20 to-transparent hidden md:block" />
              {STEPS.map((s, i) => (
                <div key={s.num} className="relative flex flex-col md:flex-row gap-6 md:gap-8 group">
                  <div className="flex-shrink-0 w-16 h-16 rounded-full bg-ndfm-surface border-2 border-[rgba(209,171,92,0.2)] flex items-center justify-center font-serif font-black text-ndfm-gold text-[20px] group-hover:bg-ndfm-gold group-hover:text-ndfm-dark group-hover:border-ndfm-gold transition-all duration-300 relative z-10 shadow-xl">
                    {s.num}
                  </div>
                  <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-3xl p-8 flex-1 group-hover:border-[rgba(209,171,92,0.4)] group-hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)] transition-all duration-300">
                    <h3 className="font-serif font-bold text-white text-[20px] mb-3">{s.title}</h3>
                    <p className="font-serif text-white/60 text-[15px] leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connect Form */}
          <div className="sticky top-28">
            <div className="bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.25)] rounded-[2.5rem] p-10 md:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
              {sent ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-8 border border-green-500/20">
                    <CheckCircle size={40} className="text-green-400" />
                  </div>
                  <h3 className="font-serif font-black text-white text-[32px] mb-4">¡Paso dado!</h3>
                  <p className="font-serif text-white/60 text-[16px] leading-relaxed max-w-[300px] mx-auto">
                    Gracias por conectar con nosotros, {form.nombre}. Nuestro equipo de bienvenida te contactará muy pronto.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-10 text-center">
                    <h2 className="font-serif font-black text-white text-[28px] mb-3">Da el primer paso</h2>
                    <p className="font-serif text-white/50 text-[15px]">Llena este formulario y nos pondremos en contacto contigo.</p>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">Nombre Completo</label>
                      <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Ej. Juan Pérez" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/40 transition-all" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-5">
                      <div>
                        <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">Correo Electrónico</label>
                        <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="tu@email.com" type="email" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/40 transition-all" />
                      </div>
                      <div>
                        <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">Teléfono</label>
                        <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="(000) 000-0000" className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/40 transition-all" />
                      </div>
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">¿Cómo nos conociste?</label>
                      <textarea value={form.mensaje} onChange={e => setForm({...form, mensaje: e.target.value})} placeholder="Cuéntanos un poco sobre ti..." rows={4} className="w-full px-5 py-4 font-serif text-[15px] text-white bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:border-ndfm-gold focus:bg-black/40 transition-all resize-none" />
                    </div>
                    <button onClick={handleSubmit} disabled={!form.nombre || !form.email} className="flex items-center justify-center gap-3 bg-white text-ndfm-dark font-sans font-bold text-[15px] w-full py-4 rounded-2xl shadow-xl hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:hover:scale-100 mt-4 group">
                      Conectar <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
          
        </div>
      </div>
      <Footer />
    </div>
  );
}