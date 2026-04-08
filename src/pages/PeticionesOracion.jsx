import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { Send, Heart } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CATEGORIAS = ["Sanidad", "Familia", "Trabajo", "Fe", "Finanzas", "Otros"];

export default function PeticionesOracion() {
  const [peticiones, setPeticiones] = useState([]);
  const [form, setForm] = useState({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    base44.entities.PeticionOracion.list("-created_date", 50).then(setPeticiones).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!form.texto) return;
    setSending(true);
    const created = await base44.entities.PeticionOracion.create({ ...form, praying_count: 0 });
    setPeticiones(prev => [created, ...prev]);
    setForm({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false });
    setSending(false);
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  const handlePray = async (p) => {
    const updated = await base44.entities.PeticionOracion.update(p.id, { praying_count: (p.praying_count || 0) + 1 });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">ORACIÓN</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Peticiones de Oración</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Creemos en el poder de la oración en comunidad. Comparte tu petición.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[900px] mx-auto">
        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 mb-12">
          <h2 className="font-serif font-bold text-white text-[20px] mb-6">Comparte tu petición</h2>
          <div className="space-y-4">
            <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre (opcional)" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
            <select value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
              {CATEGORIAS.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
            </select>
            <textarea value={form.texto} onChange={e => setForm({...form, texto: e.target.value})} placeholder="Escribe tu petición de oración..." rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.anonimo} onChange={e => setForm({...form, anonimo: e.target.checked})} className="w-4 h-4 accent-[#D1AB5C]" />
              <span className="font-sans text-[13px] text-white/60">Publicar anónimamente</span>
            </label>
            <button onClick={handleSubmit} disabled={sending || !form.texto} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40">
              <Send size={14} /> {sent ? "¡Enviada!" : sending ? "Enviando..." : "Enviar Petición"}
            </button>
          </div>
        </div>

        <h2 className="font-serif font-bold text-white text-[20px] mb-6">Peticiones de la Comunidad</h2>
        <div className="space-y-4">
          {peticiones.map(p => (
            <div key={p.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-5 flex gap-4 items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-sans font-bold text-ndfm-gold text-[11px] bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{p.categoria}</span>
                  <span className="font-sans text-[12px] text-white/40">{p.anonimo ? "Anónimo" : p.nombre || "Anónimo"}</span>
                </div>
                <p className="font-serif text-white/80 text-[14px] leading-relaxed">{p.texto}</p>
              </div>
              <button onClick={() => handlePray(p)} className="flex flex-col items-center gap-1 text-ndfm-gold/60 hover:text-ndfm-gold transition-colors">
                <Heart size={18} />
                <span className="font-sans text-[10px] font-bold">{p.praying_count || 0}</span>
              </button>
            </div>
          ))}
          {peticiones.length === 0 && <p className="font-serif text-white/35 text-center py-8">Sé el primero en compartir una petición.</p>}
        </div>
      </div>
      <Footer />
    </div>
  );
}