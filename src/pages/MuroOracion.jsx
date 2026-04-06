import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Heart, Send, CheckCircle } from "lucide-react";

const categories = ["Salud", "Familia", "Trabajo", "Fe", "Restauración", "Gratitud", "Otro"];

const initialRequests = [
  { id: 1, nombre: "María G.", category: "Familia", text: "Pido oración por la restauración de mi familia. Hay mucha división y necesitamos la paz del Padre.", praying: 14, time: "Hace 2 horas" },
  { id: 2, nombre: "Carlos R.", category: "Salud", text: "Mi madre está en el hospital. Creemos en su sanidad completa. Gracias por interceder con nosotros.", praying: 31, time: "Hace 4 horas" },
  { id: 3, nombre: "Anónimo", category: "Fe", text: "Estoy pasando por una temporada de duda. Pido que oren por mi fe y que el Padre me encuentre donde estoy.", praying: 8, time: "Hace 5 horas" },
  { id: 4, nombre: "Roberto T.", category: "Trabajo", text: "Buscando nueva dirección laboral. Confío en que el Padre tiene el lugar correcto preparado para mí.", praying: 19, time: "Hace 1 día" },
  { id: 5, nombre: "Daniela M.", category: "Gratitud", text: "Quiero dar gracias públicamente porque el Padre restauró mi matrimonio después de tres años de dificultades.", praying: 47, time: "Hace 1 día" },
];

export default function MuroOracion() {
  const [requests, setRequests] = useState(initialRequests);
  const [prayedIds, setPrayedIds] = useState([]);
  const [filter, setFilter] = useState("Todos");
  const [form, setForm] = useState({ nombre: "", category: "Familia", text: "", anonimo: false });
  const [submitted, setSubmitted] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const handlePray = (id) => {
    if (prayedIds.includes(id)) return;
    setPrayedIds([...prayedIds, id]);
    setRequests(requests.map(r => r.id === id ? { ...r, praying: r.praying + 1 } : r));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.text.trim()) return;
    const newReq = {
      id: Date.now(),
      nombre: form.anonimo ? "Anónimo" : (form.nombre || "Anónimo"),
      category: form.category,
      text: form.text,
      praying: 0,
      time: "Justo ahora",
    };
    setRequests([newReq, ...requests]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setForm({ nombre: "", category: "Familia", text: "", anonimo: false }); }, 3000);
  };

  const filtered = filter === "Todos" ? requests : requests.filter(r => r.category === filter);

  const catColors = {
    Salud: "bg-red-900/30 text-red-300",
    Familia: "bg-blue-900/30 text-blue-300",
    Trabajo: "bg-yellow-900/30 text-yellow-300",
    Fe: "bg-purple-900/30 text-purple-300",
    Restauración: "bg-green-900/30 text-green-300",
    Gratitud: "bg-ndfm-gold/20 text-ndfm-gold",
    Otro: "bg-white/10 text-white/50",
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative min-h-[44vh] flex items-center justify-center overflow-hidden pt-20">
        <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80" alt="Oración" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">MURO DE ORACIÓN</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(34px,5vw,56px)", lineHeight: 1.05 }}>Intercede con Nosotros</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-4" />
            <p className="font-serif text-white/65 text-[16px] leading-relaxed">Compartimos cargas, celebramos victorias y creemos juntos. Tu petición no está sola.</p>
          </div>
        </div>
      </section>

      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto grid lg:grid-cols-[1fr_380px] gap-10 items-start">

          {/* Wall */}
          <div>
            {/* Filter */}
            <div className="flex gap-2 flex-wrap mb-8">
              {["Todos", ...categories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${
                    filter === cat ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/50 border-white/15 hover:border-white/35"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filtered.map((req, i) => {
                const hasPrayed = prayedIds.includes(req.id);
                return (
                  <div
                    key={req.id}
                    className={`bg-ndfm-surface border border-[rgba(209,171,92,0.12)] rounded-2xl p-6 hover:border-[rgba(209,171,92,0.35)] transition-all duration-400 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                    style={{ transitionDelay: `${i * 60}ms` }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[rgba(209,171,92,0.15)] border border-[rgba(209,171,92,0.3)] flex items-center justify-center font-serif font-bold text-ndfm-gold text-[14px]">
                          {req.nombre[0]}
                        </div>
                        <div>
                          <p className="font-sans font-bold text-white text-[13px]">{req.nombre}</p>
                          <p className="font-sans text-[11px] text-white/35">{req.time}</p>
                        </div>
                      </div>
                      <span className={`font-sans text-[9px] font-bold px-2.5 py-1 rounded-full ${catColors[req.category] || catColors["Otro"]}`}>{req.category}</span>
                    </div>
                    <p className="font-serif text-white/70 text-[14px] leading-relaxed mb-4">{req.text}</p>
                    <button
                      onClick={() => handlePray(req.id)}
                      className={`flex items-center gap-2 font-sans text-[12px] font-semibold rounded-full px-4 py-2 border transition-all duration-200 ${
                        hasPrayed
                          ? "bg-[rgba(209,171,92,0.15)] border-[rgba(209,171,92,0.4)] text-ndfm-gold"
                          : "bg-white/5 border-white/15 text-white/55 hover:border-[rgba(209,171,92,0.4)] hover:text-ndfm-gold"
                      }`}
                    >
                      <Heart size={13} className={hasPrayed ? "fill-ndfm-gold text-ndfm-gold" : ""} />
                      {hasPrayed ? "Orando" : "Orar"} · {req.praying}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit form */}
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-7 sticky top-[90px]">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle size={44} className="text-ndfm-gold mx-auto mb-4" />
                <h3 className="font-serif font-bold text-white text-[20px] mb-2">¡Petición Enviada!</h3>
                <p className="font-serif text-white/55 text-[14px]">La comunidad está orando por ti ahora mismo.</p>
              </div>
            ) : (
              <>
                <h3 className="font-serif font-bold text-white text-[20px] mb-1">Compartir Petición</h3>
                <div className="w-6 h-0.5 bg-ndfm-gold mb-5" />
                <form onSubmit={handleSubmit} className="space-y-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.anonimo} onChange={(e) => setForm({ ...form, anonimo: e.target.checked })} className="rounded accent-ndfm-gold" />
                    <span className="font-sans text-[12px] text-white/60">Publicar como anónimo</span>
                  </label>
                  {!form.anonimo && (
                    <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Tu nombre" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  )}
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                    {categories.map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
                  </select>
                  <textarea required value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="Escribe tu petición de oración aquí..." rows={5} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                  <button type="submit" className="w-full flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200">
                    <Send size={15} />
                    Publicar Petición
                  </button>
                </form>
                <p className="font-sans text-[11px] text-white/25 mt-4 text-center">Tu información se trata con respeto y confidencialidad.</p>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}