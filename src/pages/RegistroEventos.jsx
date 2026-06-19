import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { CheckCircle, Send, Calendar, Users, Info } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function RegistroEventos() {
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", evento: new URLSearchParams(window.location.search).get('evento') || "", evento_id: "", evento_date: "", personas: 1, notas: "", status: "registrado" });
  const [sent, setSent] = useState(false);
  const [eventos, setEventos] = useState([]);
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Evento.list("-date", 50)
      .then((evts) => {
        setEventos(evts);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!form.evento_id && !form.evento) {
      setRegistros([]);
      return;
    }

    const query = form.evento_id ? { evento_id: form.evento_id } : { evento: form.evento };
    base44.entities.RegistroEvento.filter(query, "-created_date", 300)
      .then(setRegistros)
      .catch(() => setRegistros([]));
  }, [form.evento_id, form.evento]);

  const selectedEvent = eventos.find(e => (form.evento_id && e.id === form.evento_id) || e.title === form.evento);
  const eventRegistrations = registros.filter(r => selectedEvent ? (r.evento_id === selectedEvent.id || r.evento === selectedEvent.title) : r.evento === form.evento);

  const handleEventChange = (eventId) => {
    const event = eventos.find(e => e.id === eventId);
    setForm({
      ...form,
      evento_id: event?.id || "",
      evento: event?.title || "",
      evento_date: event?.date || "",
    });
  };
  const totalReserved = eventRegistrations.reduce((acc, curr) => acc + (Number(curr.personas) || 1), 0);
  const capacity = selectedEvent?.capacity || 100;
  const remaining = capacity - totalReserved;
  const isFull = selectedEvent && remaining <= 0;

  const handleSubmit = async () => {
    if (!form.nombre || !form.email || !form.evento || isFull) return;
    await base44.entities.RegistroEvento.create({
      ...form,
      evento_id: selectedEvent?.id || form.evento_id,
      evento: selectedEvent?.title || form.evento,
      evento_date: selectedEvent?.date || form.evento_date,
      status: form.status || "registrado",
    });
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
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Reserva de Asientos</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Asegura tu lugar y el de tu familia para nuestros próximos eventos.</p>
          </div>
        </div>
      </div>
      
      <div className="pt-8 px-6 lg:px-20 max-w-[600px] mx-auto">
        <MinistryDailyQuest
          ministryId="registro-eventos"
          questTitle="Reserva tu Lugar"
          questDescription="Registra tu asistencia a un próximo evento de la iglesia"
          xpReward={15}
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[600px] mx-auto">
        <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {sent ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="text-ndfm-gold mx-auto mb-4" />
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">¡Asientos Reservados!</h3>
              <p className="font-serif text-white/60 text-[15px] mb-6">Hemos confirmado tu asistencia. Te esperamos con gran expectativa.</p>
              <button onClick={() => { setSent(false); setForm({...form, evento: "", evento_id: "", evento_date: "", personas: 1, notas: "", status: "registrado"}); }} className="text-ndfm-gold font-sans font-bold text-[13px] hover:underline">Hacer otra reservación</button>
            </div>
          ) : loading ? (
            <div className="flex justify-center p-10"><div className="w-8 h-8 border-4 border-ndfm-gold border-t-transparent rounded-full animate-spin"/></div>
          ) : (
            <>
              <h2 className="font-serif font-bold text-white text-[20px] mb-6">Detalles de la Reserva</h2>
              <div className="space-y-4">
                
                <div>
                  <label className="block font-sans text-[11px] text-ndfm-gold uppercase font-bold tracking-wider mb-2">Selecciona el Evento</label>
                  <select value={selectedEvent?.id || ""} onChange={e => handleEventChange(e.target.value)} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all cursor-pointer">
                    <option value="" className="bg-ndfm-dark text-white/50">-- Elige un evento --</option>
                    {eventos.map(e => <option key={e.id} value={e.id} className="bg-ndfm-dark">{e.title} ({e.date})</option>)}
                  </select>
                </div>

                {selectedEvent && (
                  <div className={`p-4 rounded-xl flex items-start gap-3 border ${isFull ? 'bg-red-500/10 border-red-500/30' : 'bg-ndfm-gold/10 border-ndfm-gold/30'}`}>
                    <Info size={18} className={isFull ? "text-red-400 mt-0.5" : "text-ndfm-gold mt-0.5"} />
                    <div>
                      <p className={`font-sans font-bold text-[13px] ${isFull ? 'text-red-400' : 'text-ndfm-gold'}`}>
                        {isFull ? "¡Cupo Lleno!" : `Quedan ${remaining} asientos disponibles`}
                      </p>
                      <p className="font-sans text-[11px] text-white/60 mt-1">
                        Capacidad total: {capacity}. Reservados: {totalReserved}.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombre completo *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <div>
                    <select value={form.personas} onChange={e => setForm({...form, personas: parseInt(e.target.value)})} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                      {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n} className="bg-ndfm-dark">{n} {n === 1 ? 'persona' : 'personas'}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email *" type="email" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                  <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="Teléfono" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                </div>
                
                <textarea value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} placeholder="Notas especiales (Ej: Necesito acceso para silla de ruedas)" rows={2} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
                
                <button 
                  onClick={handleSubmit} 
                  disabled={!form.nombre || !form.email || !form.evento || isFull} 
                  className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 w-full justify-center mt-4"
                >
                  <Calendar size={16} /> Confirmar Reserva de Asientos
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