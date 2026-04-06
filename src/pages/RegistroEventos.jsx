import { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { CalendarDays, Clock, MapPin, User, Mail, CheckCircle, ChevronDown } from "lucide-react";

const events = [
  {
    id: 1,
    title: "Noche de Adoración",
    date: "Sábado 12 de Abril",
    time: "7:00 PM",
    location: "Santuario Principal",
    category: "Adoración",
    spots: 12,
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80",
  },
  {
    id: 2,
    title: "Retiro de Jóvenes NDFM",
    date: "Sábado 19 de Abril",
    time: "Todo el día",
    location: "Camp Lake Michigan",
    category: "Jóvenes",
    spots: 5,
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  },
  {
    id: 3,
    title: "Conferencia de Familia",
    date: "Sábado 26 de Abril",
    time: "10:00 AM – 5:00 PM",
    location: "Salón Multiusos",
    category: "Familia",
    spots: 30,
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80",
  },
  {
    id: 4,
    title: "Bautismos NDFM",
    date: "Domingo 3 de Mayo",
    time: "11:00 AM",
    location: "Santuario Principal",
    category: "Celebración",
    spots: 20,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80",
  },
];

export default function RegistroEventos() {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ nombre: "", email: "", adultos: "1", notas: "" });
  const [submitted, setSubmitted] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.nombre && form.email) setSubmitted(true);
  };

  const reset = () => { setSelected(null); setForm({ nombre: "", email: "", adultos: "1", notas: "" }); setSubmitted(false); };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative min-h-[44vh] flex items-center justify-center overflow-hidden pt-20">
        <img src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1600&q=80" alt="Registro" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(15,13,11,0.88)]" />
        <div className="relative z-[2] px-6 max-w-[1200px] mx-auto w-full">
          <BackButton />
          <div className="text-center mt-10 max-w-[680px] mx-auto">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">REGISTRO DE EVENTOS</span>
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(34px,5vw,56px)", lineHeight: 1.05 }}>Reserva Tu Lugar</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-4" />
            <p className="font-serif text-white/65 text-[16px] leading-relaxed">Selecciona un evento y completa tu registro. Es rápido y gratuito.</p>
          </div>
        </div>
      </section>

      <section ref={ref} className="py-16 px-6 lg:px-20 bg-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          {submitted ? (
            <div className="max-w-[520px] mx-auto text-center bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-12">
              <CheckCircle size={56} className="text-ndfm-gold mx-auto mb-5" />
              <h2 className="font-serif font-bold text-white text-[26px] mb-3">¡Registro Confirmado!</h2>
              <p className="font-serif text-white/60 text-[15px] mb-2">Hemos recibido tu registro para:</p>
              <p className="font-serif font-bold text-ndfm-gold text-[18px] mb-6">{selected?.title}</p>
              <p className="font-serif text-white/50 text-[13px] mb-8">Te enviaremos los detalles a <span className="text-ndfm-gold">{form.email}</span>. ¡Nos vemos pronto!</p>
              <button onClick={reset} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-7 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all duration-200">
                Registrar Otro Evento
              </button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1fr_420px] gap-10 items-start">
              {/* Event list */}
              <div>
                <h3 className="font-sans text-[10px] font-bold tracking-[2px] text-ndfm-gold uppercase mb-6">PRÓXIMOS EVENTOS</h3>
                <div className="space-y-4">
                  {events.map((ev, i) => (
                    <button
                      key={ev.id}
                      onClick={() => setSelected(ev)}
                      className={`w-full flex gap-4 rounded-2xl overflow-hidden border text-left transition-all duration-300 group ${
                        selected?.id === ev.id
                          ? "border-[rgba(209,171,92,0.6)] shadow-[0_0_30px_rgba(209,171,92,0.15)] bg-ndfm-surface"
                          : "border-[rgba(209,171,92,0.12)] bg-ndfm-surface hover:border-[rgba(209,171,92,0.4)]"
                      } ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                      style={{ transitionDelay: `${i * 80}ms` }}
                    >
                      <div className="w-[110px] flex-shrink-0 overflow-hidden h-[100px]">
                        <img src={ev.image} alt={ev.title} className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-400" />
                      </div>
                      <div className="p-4 flex-1">
                        <span className="font-sans text-[9px] font-bold text-ndfm-gold tracking-wider uppercase">{ev.category}</span>
                        <h4 className="font-serif font-bold text-white text-[16px] mt-0.5 mb-2">{ev.title}</h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-sans text-white/45">
                          <span className="flex items-center gap-1"><CalendarDays size={11} />{ev.date}</span>
                          <span className="flex items-center gap-1"><Clock size={11} />{ev.time}</span>
                          <span className="flex items-center gap-1"><MapPin size={11} />{ev.location}</span>
                        </div>
                        <span className={`mt-2 inline-block font-sans text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${ev.spots <= 10 ? "bg-red-900/30 text-red-300" : "bg-green-900/30 text-green-300"}`}>
                          {ev.spots} lugares disponibles
                        </span>
                      </div>
                      <div className="flex items-center pr-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${selected?.id === ev.id ? "bg-ndfm-gold border-ndfm-gold" : "border-white/25"}`}>
                          {selected?.id === ev.id && <div className="w-2.5 h-2.5 rounded-full bg-ndfm-dark" />}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Form */}
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-7 sticky top-[90px]">
                <h3 className="font-serif font-bold text-white text-[20px] mb-1">Tu Información</h3>
                <div className="w-6 h-0.5 bg-ndfm-gold mb-5" />

                {!selected && (
                  <p className="font-serif text-white/40 text-[14px] mb-4 italic">Selecciona un evento a la izquierda para continuar.</p>
                )}

                {selected && (
                  <div className="bg-[rgba(209,171,92,0.08)] border border-[rgba(209,171,92,0.2)] rounded-xl px-4 py-3 mb-5">
                    <p className="font-sans text-[9px] font-bold text-ndfm-gold uppercase tracking-wider mb-0.5">Evento seleccionado</p>
                    <p className="font-serif font-bold text-white text-[15px]">{selected.title}</p>
                    <p className="font-sans text-[12px] text-white/50">{selected.date} · {selected.time}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Nombre completo" className="w-full pl-10 pr-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  </div>
                  <div className="relative">
                    <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Correo electrónico" className="w-full pl-10 pr-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  </div>
                  <div className="relative">
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                    <select value={form.adultos} onChange={(e) => setForm({ ...form, adultos: e.target.value })} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all appearance-none">
                      {[1,2,3,4,5,6].map(n => <option key={n} value={n} className="bg-ndfm-dark">{n} {n === 1 ? "persona" : "personas"}</option>)}
                    </select>
                  </div>
                  <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} placeholder="Notas adicionales (opcional)" rows={3} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                  <button
                    type="submit"
                    disabled={!selected}
                    className="w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    Confirmar Registro →
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}