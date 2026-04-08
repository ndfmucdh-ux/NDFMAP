import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { Send, Heart, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";

const CATEGORIAS = ["Sanidad", "Familia", "Trabajo", "Fe", "Finanzas", "Otros"];

export default function SistemaOracion() {
  const [peticiones, setPeticiones] = useState([]);
  const [form, setForm] = useState({ nombre: "", categoria: "Sanidad", texto: "", anonimo: false });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    base44.entities.PeticionOracion.list("-created_date", 50).then(setPeticiones).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!form.texto) return;
    setSending(true);
    const created = await base44.entities.PeticionOracion.create({ ...form, praying_count: 0 });
    setPeticiones(prev => [created, ...prev]);
    
    try {
      const me = await base44.auth.me();
      if (me) {
        await base44.auth.updateMe({ points: (me.points || 0) + 10 });
      }
    } catch(e) {}
    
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
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.75)]" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">INTERCESIÓN</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)" }}>Sistema y Muro de Oración</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Una red de intercesión que sostiene en oración a cada miembro de la familia NDFM. Creemos en el poder de la oración en comunidad.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1100px] mx-auto">
        <div className="grid lg:grid-cols-3 gap-10">
          
          {/* Left Column: Form & Call to Action */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8">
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
                <button onClick={handleSubmit} disabled={sending || !form.texto} className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 w-full rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 mt-2">
                  <Send size={14} /> {sent ? "¡Enviada!" : sending ? "Enviando..." : "Enviar Petición"}
                </button>
              </div>
            </div>

            <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-3xl p-8 text-center cursor-pointer hover:bg-ndfm-gold/15 transition-all" onClick={() => { navigate("/voluntarios"); window.scrollTo(0,0); }}>
              <Users size={32} className="text-ndfm-gold mx-auto mb-4" />
              <h3 className="font-serif font-bold text-white text-[18px] mb-2">Únete al Equipo</h3>
              <p className="font-sans text-white/60 text-[13px] leading-relaxed mb-4">Sé parte del equipo de intercesión oficial de NDFM.</p>
              <span className="font-sans text-[12px] font-bold text-ndfm-gold">Inscribirme →</span>
            </div>
          </div>

          {/* Right Column: Wall */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif font-bold text-white text-[24px]">Muro de Oración</h2>
              <span className="bg-white/5 border border-white/10 text-white/50 font-sans text-[11px] px-3 py-1 rounded-full">
                {peticiones.length} peticiones
              </span>
            </div>
            
            <div className="space-y-4">
              {peticiones.map(p => (
                <div key={p.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 flex gap-5 items-start hover:border-[rgba(209,171,92,0.3)] transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-sans font-bold text-ndfm-gold text-[10px] uppercase tracking-wider bg-ndfm-gold/10 px-2 py-0.5 rounded-full">{p.categoria}</span>
                      <span className="font-sans text-[12px] text-white/40">{p.anonimo ? "Anónimo" : p.nombre || "Anónimo"}</span>
                      {p.created_date && <span className="font-sans text-[11px] text-white/25 ml-auto">{new Date(p.created_date).toLocaleDateString()}</span>}
                    </div>
                    <p className="font-serif text-white/80 text-[15px] leading-relaxed">{p.texto}</p>
                  </div>
                  <button onClick={() => handlePray(p)} className="flex flex-col items-center justify-center gap-1.5 w-16 h-16 rounded-2xl bg-white/5 hover:bg-ndfm-gold/10 text-white/30 hover:text-ndfm-gold transition-colors border border-white/5 hover:border-ndfm-gold/30">
                    <Heart size={18} className={p.praying_count > 0 ? "fill-ndfm-gold/20 text-ndfm-gold" : ""} />
                    <span className="font-sans text-[11px] font-bold">{p.praying_count || 0}</span>
                  </button>
                </div>
              ))}
              {peticiones.length === 0 && (
                <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/5">
                  <Heart size={40} className="text-white/20 mx-auto mb-4" />
                  <p className="font-serif text-white/40 text-[18px]">Sé el primero en compartir una petición.</p>
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
      <Footer />
    </div>
  );
}