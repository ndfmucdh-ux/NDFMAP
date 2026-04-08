import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState } from "react";
import { CheckCircle, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function RegistroEventos() {
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", evento: "", personas: "1", notas: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!form.nombre || !form.email || !form.evento) return;
    await base44.entities.RegistroEvento.create(form);
    setSent(true);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">REGISTRO</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Registro de Eventos</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Regístrate para los próximos eventos de NDFM.</p>
          </div>
        </div>
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[600px] mx-auto">
        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
          {sent ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="text-ndfm-gold mx-auto mb-4" />
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Registro exitoso!</h3>
              <p className="font-serif text-white/60 text-[15px]">Hemos recibido tu registro. Pronto te enviaremos los detalles a tu correo.</p>
            </div>
          ) : (
            <>
              <h2 className="font-serif font-bold text-white text-[20px] mb-6">Completa tu registro</h2>
              <div className="space-y-4">
                <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombre completo *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email *" type="email" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="Teléfono" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <input value={form.evento} onChange={e => setForm({...form, evento: e.target.value})} placeholder="Evento al que deseas asistir *" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <div>
                  <label className="block font-sans text-[12px] text-white/50 mb-2">Número de personas</label>
                  <select value={form.personas} onChange={e => setForm({...form, personas: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                    {["1","2","3","4","5","6+"].map(n => <option key={n} value={n} className="bg-ndfm-dark">{n}</option>)}
                  </select>
                </div>
                <textarea value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} placeholder="Notas adicionales (opcional)" rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                <button onClick={handleSubmit} disabled={!form.nombre || !form.email || !form.evento} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 w-full justify-center">
                  <Send size={14} /> Confirmar Registro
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