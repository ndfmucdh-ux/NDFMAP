import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

const CATEGORIES = ["Todos", "Salud", "Familia", "Trabajo", "Fe", "Finanzas", "Otros"];

export default function SistemaOracion() {
  const [peticiones, setPeticiones] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [form, setForm] = useState({ nombre: "", categoria: "Otros", texto: "", anonimo: false });
  const [submitted, setSubmitted] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.PeticionOracion.list("-created_date", 50).then(setPeticiones).catch(() => {});
  }, []);

  const filtered = activeCategory === "Todos" ? peticiones : peticiones.filter(p => p.categoria === activeCategory);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.texto) return;
    const created = await base44.entities.PeticionOracion.create({ ...form, praying_count: 0 });
    setPeticiones(prev => [created, ...prev]);
    setForm({ nombre: "", categoria: "Otros", texto: "", anonimo: false });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const handlePray = async (p) => {
    const updated = await base44.entities.PeticionOracion.update(p.id, { praying_count: (p.praying_count || 0) + 1 });
    setPeticiones(prev => prev.map(x => x.id === p.id ? updated : x));
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80" alt="Oración" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.9)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">SISTEMA DE ORACIÓN</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>Muro de Intercesión</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Comparte tu petición y la comunidad orará contigo. No estás solo.</p>
          </div>
        </div>
      </section>

      {/* Submit form */}
      <section className="py-14 px-6 lg:px-20 bg-ndfm-deeper">
        <div className="max-w-[680px] mx-auto bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
          {submitted ? (
            <div className="text-center py-6">
              <div className="text-5xl mb-4">🙏</div>
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Petición Enviada!</h3>
              <p className="font-serif text-white/60 text-[15px]">La comunidad estará orando por ti.</p>
            </div>
          ) : (
            <>
              <h3 className="font-serif font-bold text-white text-[20px] mb-5 text-center">Enviar Petición de Oración</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Tu nombre (opcional)" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <select value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                    {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                  </select>
                </div>
                <textarea required value={form.texto} onChange={e => setForm({ ...form, texto: e.target.value })} placeholder="Escribe tu petición de oración..." rows={4} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.anonimo} onChange={e => setForm({ ...form, anonimo: e.target.checked })} className="accent-ndfm-gold" />
                  <span className="font-sans text-[13px] text-white/60">Publicar como anónimo</span>
                </label>
                <button type="submit" className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200">
                  Enviar Petición →
                </button>
              </form>
            </>
          )}
        </div>
      </section>

      {/* Filter */}
      <div className="px-6 lg:px-20 py-6 bg-ndfm-dark border-b border-white/5">
        <div className="max-w-[1200px] mx-auto flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Prayer cards */}
      <section ref={ref} className="py-14 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p, i) => (
            <div key={p.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.35)] transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 60}ms` }}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-sans text-[10px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full">{p.categoria}</span>
                <span className="font-sans text-[11px] text-white/30">{p.anonimo ? "Anónimo" : (p.nombre || "Anónimo")}</span>
              </div>
              <p className="font-serif text-white/75 text-[14px] leading-relaxed mb-5 line-clamp-4">{p.texto}</p>
              <button onClick={() => handlePray(p)} className="flex items-center gap-2 text-ndfm-gold font-sans text-[12px] font-semibold hover:text-ndfm-gold-light transition-colors">
                🙏 Orando por ti ({p.praying_count || 0})
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 text-center py-16">
              <p className="font-serif text-white/35 text-[18px]">No hay peticiones en esta categoría aún.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}