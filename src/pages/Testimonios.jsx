import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { Send, Star, Video } from "lucide-react";
import { Link } from "react-router-dom";

const SAMPLE = [
  { nombre: "María G.", texto: "Dios restauró mi familia completamente. Lo que parecía imposible, Él lo hizo posible.", categoria: "Restauración" },
  { nombre: "Carlos R.", texto: "Encontré mi identidad como hijo de Dios en NDFM. Nunca más seré el mismo.", categoria: "Identidad" },
  { nombre: "Ana L.", texto: "Fui sanada de una enfermedad que los médicos no podían explicar. ¡Dios es fiel!", categoria: "Sanidad" },
];

export default function Testimonios() {
  const [form, setForm] = useState({ nombre: "", categoria: "General", texto: "" });
  const [testimonios, setTestimonios] = useState(SAMPLE);
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!form.texto || !form.nombre) return;
    setTestimonios(prev => [form, ...prev]);
    setForm({ nombre: "", categoria: "General", texto: "" });
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">TESTIMONIOS</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Testimonios</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Historias reales de lo que Dios está haciendo en nuestra comunidad.</p>
            <Link to="/testimonios-multimedia" className="inline-flex items-center gap-2 mt-6 bg-white/5 border border-white/10 hover:border-ndfm-gold text-white px-6 py-3 rounded-full font-sans font-bold text-[13px] transition-all hover:bg-white/10">
              <Video size={16} className="text-ndfm-gold" />
              Ver Testimonios en Video
            </Link>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 mb-12">
          <h2 className="font-serif font-bold text-white text-[20px] mb-6">Comparte tu testimonio</h2>
          <div className="space-y-4">
            <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
            <textarea value={form.texto} onChange={e => setForm({...form, texto: e.target.value})} placeholder="Cuenta lo que Dios hizo en tu vida *" rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
            <button onClick={handleSubmit} disabled={!form.texto || !form.nombre} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40">
              <Send size={14} /> {sent ? "¡Gracias!" : "Compartir"}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {testimonios.map((t, i) => (
            <div key={i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, j) => <Star key={j} size={12} className="text-ndfm-gold fill-ndfm-gold" />)}
              </div>
              <p className="font-serif text-white/80 text-[15px] leading-relaxed mb-3 italic">"{t.texto}"</p>
              <span className="font-sans font-bold text-ndfm-gold text-[12px]">{t.nombre}</span>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}