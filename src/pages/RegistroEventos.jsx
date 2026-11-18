import Nav from "../components/Nav";
import NativeSelect from "@/components/ui/NativeSelect";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { CheckCircle, Send, Calendar, Users, Info } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { useAuth } from '@/lib/AuthContext';
import { useQueryClient } from '@tanstack/react-query';

export default function RegistroEventos() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", evento: new URLSearchParams(window.location.search).get('evento') || "", evento_id: new URLSearchParams(window.location.search).get('evento_id') || "", evento_date: "", personas: 1, notas: "", status: "registrado" });
  const [sent, setSent] = useState(false);
  const [eventos, setEventos] = useState([]);
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([base44.entities.Evento.list('-date', 200), base44.functions.invoke('fetchBreezeCalendar', {})]).then(([local, external]) => {
      if (!active) return;
      const events = local.status === 'fulfilled' ? local.value : [];
      const breeze = external.status === 'fulfilled' ? (external.value.data?.events || []).map(event => ({ ...event, id: `breeze_${event.id || event.date + '_' + event.title}` })) : [];
      setEventos([...events, ...breeze]);
      if (local.status === 'rejected' && !breeze.length) setError('No pudimos cargar los eventos. Vuelve a abrir esta sección.');
      setLoading(false);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (user) setForm(previous => ({ ...previous, nombre: previous.nombre || user.full_name || '', email: previous.email || user.email || '' })); }, [user]);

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
  const capacity = Number(selectedEvent?.capacity) || null;
  const remaining = capacity === null ? Infinity : capacity - totalReserved;
  const isFull = selectedEvent && capacity !== null && remaining <= 0;

  const handleSubmit = async () => {
    if (submitting || !selectedEvent || isFull) return;
    if (!form.nombre.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) { setError('Ingresa tu nombre y un correo electrónico válido.'); return; }
    if (form.personas > remaining) { setError('La cantidad de personas supera el cupo publicado disponible.'); return; }
    setSubmitting(true); setError('');
    try {
      await base44.entities.RegistroEvento.create({ ...form, nombre: form.nombre.trim(), email: form.email.trim().toLowerCase(), evento_id: selectedEvent.id, evento: selectedEvent.title, evento_date: selectedEvent.date || '', status: 'registrado' });
      queryClient.invalidateQueries({ queryKey: ['event-registrations'] });
      setSent(true);
    } catch { setError('No pudimos guardar tu registro. Inténtalo nuevamente.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="bg-calm-bg min-h-screen">
      <Nav />
      <div className="pt-4 px-6 max-w-[600px] mx-auto">
        <MinistryDailyQuest
          ministryId="registro-eventos"
          questTitle="Reserva tu Lugar"
          questDescription="Registra tu asistencia a un próximo evento de la iglesia"
          xpReward={15}
        />
      </div>
      <div className="py-16 px-6 lg:px-20 max-w-[600px] mx-auto">
        <div className="bg-calm-paper border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {sent ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="text-calm-accent mx-auto mb-4" />
              <h3 className="font-serif font-bold text-calm-ink text-[22px] mb-2">Tu inscripción quedó registrada.</h3>
              <p className="font-serif text-calm-muted text-[15px] mb-6">Gracias por participar. Nuestro equipo tiene los datos de tu inscripción.</p>
              <button onClick={() => { setSent(false); setForm({...form, evento: "", evento_id: "", evento_date: "", personas: 1, notas: "", status: "registrado"}); }} className="text-calm-accent font-sans font-bold text-[13px] hover:underline">Hacer otra reservación</button>
            </div>
          ) : loading ? (
            <div className="flex justify-center p-10"><div className="w-8 h-8 border-4 border-calm-accent border-t-transparent rounded-full animate-spin"/></div>
          ) : (
            <>
              <h2 className="font-serif font-bold text-calm-ink text-[20px] mb-6">Detalles de la Reserva</h2>
              <div className="space-y-4">
                
                <div>
                  <label className="block font-sans text-[11px] text-calm-accent uppercase font-bold tracking-wider mb-2">Selecciona el Evento</label>
                  <NativeSelect value={selectedEvent?.id || ""} onChange={e => handleEventChange(e.target.value)} className="w-full px-4 py-3 font-serif text-[14px] text-calm-ink bg-calm-sand border border-calm-line rounded-xl focus:outline-none focus:border-calm-accent transition-all cursor-pointer">
                    <option value="" className="bg-calm-bg text-calm-muted">-- Elige un evento --</option>
                    {eventos.map(e => <option key={e.id} value={e.id} className="bg-calm-bg">{e.title} ({e.date})</option>)}
                  </NativeSelect>
                </div>

                {selectedEvent && (
                  <div className={`p-4 rounded-xl flex items-start gap-3 border ${isFull ? 'bg-red-500/10 border-red-500/30' : 'bg-calm-accent/10 border-calm-accent/40'}`}>
                    <Info size={18} className={isFull ? "text-red-400 mt-0.5" : "text-calm-accent mt-0.5"} />
                    <div>
                      <p className={`font-sans font-bold text-[13px] ${isFull ? 'text-red-400' : 'text-calm-accent'}`}>
                        {isFull ? 'Cupo completo' : 'Información del encuentro'}
                      </p>
                      <p className="font-sans text-[11px] text-calm-muted mt-1">
                        {capacity ? `Capacidad publicada: ${capacity} personas.` : 'Consulta con nuestro equipo si necesitas ayuda para asistir.'}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombre completo *" className="w-full px-4 py-3 font-serif text-[14px] text-calm-ink bg-calm-sand border border-calm-line rounded-xl focus:outline-none focus:border-calm-accent transition-all" />
                  <div>
                    <NativeSelect value={form.personas} onChange={e => setForm({...form, personas: parseInt(e.target.value)})} className="w-full px-4 py-3 font-sans text-[13px] text-calm-ink bg-calm-sand border border-calm-line rounded-xl focus:outline-none focus:border-calm-accent transition-all">
                      {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n} className="bg-calm-bg">{n} {n === 1 ? 'persona' : 'personas'}</option>)}
                    </NativeSelect>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email *" type="email" className="w-full px-4 py-3 font-sans text-[13px] text-calm-ink bg-calm-sand border border-calm-line rounded-xl focus:outline-none focus:border-calm-accent transition-all" />
                  <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="Teléfono" className="w-full px-4 py-3 font-sans text-[13px] text-calm-ink bg-calm-sand border border-calm-line rounded-xl focus:outline-none focus:border-calm-accent transition-all" />
                </div>
                
                <textarea value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} placeholder="Notas especiales (Ej: Necesito acceso para silla de ruedas)" rows={2} className="w-full px-4 py-3 font-serif text-[14px] text-calm-ink bg-calm-sand border border-calm-line rounded-xl focus:outline-none focus:border-calm-accent transition-all resize-none" />
                
                {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
                {!eventos.length && <p className="text-calm-muted text-sm">No hay encuentros disponibles para inscripción.</p>}
                <button 
                  onClick={handleSubmit} 
                  disabled={submitting || !form.nombre || !form.email || !selectedEvent || isFull} 
                  className="flex items-center gap-2 bg-ndfm-gold text-calm-paper font-sans font-bold text-[14px] px-8 py-4 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40 w-full justify-center mt-4"
                >
                  <Calendar size={16} /> {submitting ? 'Guardando…' : 'Enviar inscripción'}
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