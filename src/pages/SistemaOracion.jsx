import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { Heart, Send, CheckCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CATEGORIES = ["Salud", "Familia", "Trabajo", "Fe", "Restauración", "Gratitud", "Ministerio", "Nación", "Otro"];

const catColors = {
  Salud: "bg-red-900/30 text-red-300",
  Familia: "bg-blue-900/30 text-blue-300",
  Trabajo: "bg-yellow-900/30 text-yellow-300",
  Fe: "bg-purple-900/30 text-purple-300",
  Restauración: "bg-green-900/30 text-green-300",
  Gratitud: "bg-ndfm-gold/20 text-ndfm-gold",
  Ministerio: "bg-indigo-900/30 text-indigo-300",
  Nación: "bg-orange-900/30 text-orange-300",
  Otro: "bg-white/10 text-white/50",
};

const staticRequests = [
  { id: "s1", nombre: "María G.", categoria: "Familia", texto: "Pido oración por la restauración de mi familia. Hay mucha división y necesitamos la paz del Padre.", praying_count: 14, created_date: "Hace 2 horas" },
  { id: "s2", nombre: "Carlos R.", categoria: "Salud", texto: "Mi madre está en el hospital. Creemos en su sanidad completa. Gracias por interceder con nosotros.", praying_count: 31, created_date: "Hace 4 horas" },
  { id: "s3", nombre: "Anónimo", categoria: "Fe", texto: "Estoy pasando por una temporada de duda. Pido que oren por mi fe y que el Padre me encuentre donde estoy.", praying_count: 8, created_date: "Hace 5 horas" },
  { id: "s4", nombre: "Roberto T.", categoria: "Trabajo", texto: "Buscando nueva dirección laboral. Confío en que el Padre tiene el lugar correcto preparado para mí.", praying_count: 19, created_date: "Hace 1 día" },
  { id: "s5", nombre: "Daniela M.", categoria: "Gratitud", texto: "Quiero dar gracias públicamente porque el Padre restauró mi matrimonio después de tres años de dificultades.", praying_count: 47, created_date: "Hace 1 día" },
];

export default function SistemaOracion() {
  const [tab, setTab] = useState("muro");
  const [filter, setFilter] = useState("Todos");
  const [entityRequests, setEntityRequests] = useState([]);
  const [prayedIds, setPrayedIds] = useState([]);
  const [form, setForm] = useState({ nombre: "", categoria: "Familia", texto: "", anonimo: false });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.PeticionOracion.list("-created_date", 50).then(setEntityRequests).catch(() => {});
  }, []);

  const allRequests = [
    ...entityRequests.map(r => ({ ...r, isEntity: true })),
    ...staticRequests,
  ];

  const filtered = filter === "Todos" ? allRequests : allRequests.filter(r => r.categoria === filter);

  const handlePray = async (req) => {
    if (prayedIds.includes(req.id)) return;
    setPrayedIds(prev => [...prev, req.id]);
    if (req.isEntity) {
      await base44.entities.PeticionOracion.update(req.id, { praying_count: (req.praying_count || 0) + 1 });
      setEntityRequests(prev => prev.map(r => r.id === req.id ? { ...r, praying_count: r.praying_count + 1 } : r));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.texto.trim()) return;
    setSubmitting(true);
    await base44.entities.PeticionOracion.create({
      nombre: form.anonimo ? "Anónimo" : (form.nombre || "Anónimo"),
      categoria: form.categoria,
      texto: form.texto,
      anonimo: form.anonimo,
      praying_count: 0,
    });
    const updated = await base44.entities.PeticionOracion.list("-created_date", 50);
    setEntityRequests(updated);
    setSubmitting(false);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm({ nombre: "", categoria: "Familia", texto: "", anonimo: false });
      setTab("muro");
    }, 2500);
  };

  const getTimeAgo = (dateStr) => {
    if (!dateStr || dateStr.includes("hora") || dateStr.includes("día")) return dateStr;
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `Hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Hace ${hours} horas`;
    return `Hace ${Math.floor(hours / 24)} días`;
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80" alt="Oración" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,13,11,0.92)]" />
        </div>
        <div className="relative z-[2] max-w-[1200px] mx-auto">
          <BackButton />
          <div className="text-center mt-8 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">
              ORACIÓN & COMUNIDAD
            </span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.05 }}>
              Juntos en Oración
            </h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">
              Comparte tu petición, ora por otros y experimenta la cobertura de la comunidad. Nadie lleva una carga solo.
            </p>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="bg-ndfm-deeper border-b border-white/5 sticky top-[72px] z-30">
        <div className="max-w-[1100px] mx-auto px-6 flex gap-1 py-3">
          {[
            { key: "muro", label: "🙏 Muro de Oración" },
            { key: "enviar", label: "✉️ Enviar Petición" },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`font-sans text-[13px] font-semibold px-6 py-2.5 rounded-full transition-all duration-200 ${
                tab === t.key ? "bg-ndfm-gold text-ndfm-dark" : "text-white/55 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <section ref={ref} className="py-12 px-6 lg:px-20 bg-ndfm-dark min-h-[60vh]">
        <div className="max-w-[1100px] mx-auto">

          {tab === "muro" && (
            <>
              {/* Category filter */}
              <div className="flex gap-2 flex-wrap mb-8">
                {["Todos", ...CATEGORIES].map((cat) => (
                  <button key={cat} onClick={() => setFilter(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${filter === cat ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/50 border-white/15 hover:border-white/35"}`}>
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {filtered.map((req, i) => {
                  const hasPrayed = prayedIds.includes(req.id);
                  return (
                    <div key={req.id} className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.35)] transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${i * 50}ms` }}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[rgba(209,171,92,0.15)] border border-[rgba(209,171,92,0.3)] flex items-center justify-center font-serif font-bold text-ndfm-gold text-[14px]">
                            {(req.nombre || "A")[0]}
                          </div>
                          <div>
                            <p className="font-sans font-bold text-white text-[13px]">{req.nombre || "Anónimo"}</p>
                            <p className="font-sans text-[11px] text-white/35">{getTimeAgo(req.created_date)}</p>
                          </div>
                        </div>
                        <span className={`font-sans text-[9px] font-bold px-2.5 py-1 rounded-full ${catColors[req.categoria] || catColors["Otro"]}`}>{req.categoria}</span>
                      </div>
                      <p className="font-serif text-white/70 text-[14px] leading-relaxed mb-4">{req.texto}</p>
                      <button onClick={() => handlePray(req)} className={`flex items-center gap-2 font-sans text-[12px] font-semibold rounded-full px-4 py-2 border transition-all duration-200 ${hasPrayed ? "bg-[rgba(209,171,92,0.15)] border-[rgba(209,171,92,0.4)] text-ndfm-gold" : "bg-white/5 border-white/15 text-white/55 hover:border-[rgba(209,171,92,0.4)] hover:text-ndfm-gold"}`}>
                        <Heart size={13} className={hasPrayed ? "fill-ndfm-gold text-ndfm-gold" : ""} />
                        {hasPrayed ? "Orando" : "Orar"} · {(req.praying_count || 0) + (hasPrayed && !req.isEntity ? 1 : 0)}
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-10 text-center">
                <button onClick={() => setTab("enviar")} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all duration-200">
                  + Compartir Mi Petición
                </button>
              </div>
            </>
          )}

          {tab === "enviar" && (
            <div className="max-w-[600px] mx-auto">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
                {submitted ? (
                  <div className="text-center py-10">
                    <CheckCircle size={52} className="text-ndfm-gold mx-auto mb-4" />
                    <h3 className="font-serif font-bold text-white text-[24px] mb-2">¡Petición Enviada!</h3>
                    <p className="font-serif text-white/55 text-[15px] leading-relaxed">La comunidad ya está orando por ti. El Padre escucha.</p>
                  </div>
                ) : (
                  <>
                    <h3 className="font-serif font-bold text-white text-[22px] mb-1">¿Cómo Podemos Orar por Ti?</h3>
                    <div className="w-6 h-0.5 bg-ndfm-gold mb-6" />
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={form.anonimo} onChange={(e) => setForm({ ...form, anonimo: e.target.checked })} className="rounded accent-ndfm-gold" />
                        <span className="font-sans text-[12px] text-white/60">Publicar como anónimo</span>
                      </label>
                      {!form.anonimo && (
                        <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Tu nombre" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                      )}
                      <div>
                        <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Categoría</label>
                        <div className="flex flex-wrap gap-2">
                          {CATEGORIES.map(cat => (
                            <button key={cat} type="button" onClick={() => setForm({ ...form, categoria: cat })} className={`font-sans text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all ${form.categoria === cat ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/50 border-white/15 hover:border-ndfm-gold/40"}`}>
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea required value={form.texto} onChange={(e) => setForm({ ...form, texto: e.target.value })} placeholder="Escribe tu petición de oración aquí..." rows={5} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                      <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200 disabled:opacity-60">
                        <Send size={16} />
                        {submitting ? "Enviando..." : "Publicar Petición"}
                      </button>
                    </form>
                    <p className="font-sans text-[11px] text-white/25 mt-4 text-center">Tu información se trata con respeto y confidencialidad.</p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}