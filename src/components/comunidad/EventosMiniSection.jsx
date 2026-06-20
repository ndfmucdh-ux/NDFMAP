import { useState, useEffect } from "react";
import { Calendar, Clock, MapPin, Plus, Edit, Trash2, X, Save, Users, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import MiniCalendarPicker from "../MiniCalendarPicker";
import AiImageGenerator from "../AiImageGenerator";

function CalendarGrid({ events, selectedDate, onSelectDate, month, onChangeMonth }) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const firstDay = new Date(year, m, 1).getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const monthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const dayNames = ["D","L","M","Mi","J","V","S"];

  const hasEvent = (day) => {
    if (!day) return false;
    const dateStr = `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.some(e => e.date === dateStr);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => onChangeMonth(new Date(year, m - 1, 1))} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 transition-colors"><ChevronLeft size={14} /></button>
        <span className="font-sans text-[13px] font-bold text-white/80">{monthNames[m]} {year}</span>
        <button onClick={() => onChangeMonth(new Date(year, m + 1, 1))} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 transition-colors"><ChevronRight size={14} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {dayNames.map(d => <div key={d} className="text-center font-sans text-[9px] font-bold text-white/30 uppercase py-1">{d}</div>)}
        {days.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const dateStr = `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === new Date().toISOString().split('T')[0];
          const has = hasEvent(day);
          return (
            <button key={day} onClick={() => onSelectDate(dateStr)}
              className={`aspect-square flex flex-col items-center justify-center rounded-lg text-[12px] font-sans font-bold transition-all relative ${isSelected ? 'bg-ndfm-gold text-ndfm-dark' : isToday ? 'bg-ndfm-gold/20 text-ndfm-gold' : 'text-white/60 hover:bg-white/5'}`}>
              {day}
              {has && !isSelected && <div className="absolute bottom-0.5 w-1 h-1 rounded-full bg-ndfm-gold" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function EventosMiniSection() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", date: "", time: "", description: "", location: "", image_url: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.Evento.list("-date", 50).then(setEvents).catch(() => {});
    if (user) {
      base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 100).then(setRegistrations).catch(() => {});
    }
  }, [user]);

  const dayEvents = events.filter(e => e.date === selectedDate);
  const upcomingEvents = events.filter(e => e.date >= new Date().toISOString().split('T')[0]).slice(0, 5);

  const handleSave = async () => {
    if (!form.title || !form.date) return;
    setSaving(true);
    try {
      if (form.id) {
        await base44.entities.Evento.update(form.id, form);
      } else {
        await base44.entities.Evento.create(form);
      }
      setShowForm(false);
      setForm({ title: "", date: "", time: "", description: "", location: "", image_url: "" });
      const refreshed = await base44.entities.Evento.list("-date", 50);
      setEvents(refreshed);
    } catch (error) {
      toast.error("No se pudo guardar el evento.");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar evento?")) return;
    try {
      await base44.entities.Evento.delete(id);
      setEvents(events.filter(e => e.id !== id));
    } catch (error) {
      toast.error("No se pudo eliminar el evento.");
    }
  };

  const handleRsvp = async (evento) => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    const existing = registrations.find(r => r.evento_id === evento.id || r.evento === evento.title);
    try {
      if (existing) {
        await base44.entities.RegistroEvento.delete(existing.id);
        setRegistrations(registrations.filter(r => r.id !== existing.id));
      } else {
        const reg = await base44.entities.RegistroEvento.create({
          nombre: user.full_name || user.email,
          email: user.email,
          evento: evento.title,
          evento_id: evento.id,
          evento_date: evento.date || "",
          personas: 1,
          status: "registrado",
        });
        setRegistrations([...registrations, reg]);
      }
    } catch (error) {
      toast.error("No se pudo actualizar tu RSVP.");
    }
  };

  const isRsvpd = (evento) => registrations.some(r => r.evento_id === evento.id || r.evento === evento.title);

  return (
    <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-[2rem] overflow-hidden">
      {/* Header */}
      <div className="p-5 lg:p-8 border-b border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center">
              <Calendar size={22} className="text-ndfm-gold" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-[20px]">Eventos</h3>
              <p className="font-sans text-[11px] text-white/40">{upcomingEvents.length} próximos</p>
            </div>
          </div>
          {isAdmin && (
            <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[11px] px-4 py-2 rounded-full hover:bg-ndfm-gold-light transition-all">
              <Plus size={13} /> Evento
            </button>
          )}
        </div>
        {/* Calendar */}
        <CalendarGrid events={events} selectedDate={selectedDate} onSelectDate={setSelectedDate} month={month} onChangeMonth={setMonth} />
      </div>

      {/* Day Events */}
      <div className="p-5 lg:p-8">
        {dayEvents.length === 0 ? (
          <p className="font-sans text-[13px] text-white/30 text-center py-6">No hay eventos para esta fecha</p>
        ) : (
          <div className="space-y-3">
            {dayEvents.map(ev => (
              <div key={ev.id} className="bg-black/20 border border-white/5 rounded-2xl p-4 group relative">
                {isAdmin && (
                  <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button onClick={() => { setForm(ev); setShowForm(true); }} className="w-7 h-7 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white"><Edit size={11} /></button>
                    <button onClick={() => handleDelete(ev.id)} className="w-7 h-7 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500"><Trash2 size={11} /></button>
                  </div>
                )}
                {ev.image_url && <img src={ev.image_url} alt="" className="w-full h-28 object-cover rounded-xl mb-3" />}
                <h4 className="font-serif font-bold text-white text-[16px] mb-1">{ev.title}</h4>
                <div className="flex flex-wrap gap-3 font-sans text-[11px] text-white/45 mb-2">
                  {ev.time && <span className="flex items-center gap-1"><Clock size={11} /> {ev.time}</span>}
                  {ev.location && <span className="flex items-center gap-1"><MapPin size={11} /> {ev.location}</span>}
                </div>
                {ev.description && <p className="font-sans text-[12px] text-white/50 leading-relaxed mb-3 line-clamp-2">{ev.description}</p>}
                <button onClick={() => handleRsvp(ev)}
                  className={`flex items-center gap-2 font-sans font-bold text-[12px] px-4 py-2 rounded-full transition-all ${isRsvpd(ev) ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark'}`}>
                  {isRsvpd(ev) ? <><Check size={13} /> Confirmado</> : <><Users size={13} /> RSVP</>}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Upcoming list */}
        {dayEvents.length === 0 && upcomingEvents.length > 0 && (
          <div className="mt-4">
            <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-3">Próximos Eventos</p>
            <div className="space-y-2">
              {(() => {
                const EV_COLORS = [
                  { bg: "from-ndfm-gold/15 to-amber-500/5", border: "border-ndfm-gold/20", badge: "bg-ndfm-gold/15", text: "text-ndfm-gold" },
                  { bg: "from-sky-500/15 to-blue-500/5", border: "border-sky-400/20", badge: "bg-sky-500/15", text: "text-sky-400" },
                  { bg: "from-violet-500/15 to-purple-500/5", border: "border-violet-400/20", badge: "bg-violet-500/15", text: "text-violet-400" },
                  { bg: "from-emerald-500/15 to-teal-500/5", border: "border-emerald-400/20", badge: "bg-emerald-500/15", text: "text-emerald-400" },
                  { bg: "from-rose-500/15 to-pink-500/5", border: "border-rose-400/20", badge: "bg-rose-500/15", text: "text-rose-400" },
                ];
                return upcomingEvents.map((ev, ei) => {
                  const ec = EV_COLORS[ei % EV_COLORS.length];
                  return (
                    <button key={ev.id} onClick={() => { setSelectedDate(ev.date); setMonth(new Date(ev.date)); }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${ec.bg} border ${ec.border} hover:shadow-md transition-all text-left`}>
                      <div className={`w-10 h-10 rounded-xl ${ec.badge} flex flex-col items-center justify-center shrink-0`}>
                        <span className={`font-sans text-[8px] font-bold ${ec.text} uppercase`}>{new Date(ev.date + 'T12:00').toLocaleDateString('es', { month: 'short' })}</span>
                        <span className="font-sans text-[14px] font-black text-white leading-none">{new Date(ev.date + 'T12:00').getDate()}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-sans text-[12px] font-bold text-white/80 truncate">{ev.title}</p>
                        <p className="font-sans text-[10px] text-white/35">{ev.time} {ev.location ? `· ${ev.location}` : ''}</p>
                      </div>
                    </button>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Event Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[480px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-serif font-bold text-white text-[18px]">{form.id ? "Editar" : "Nuevo"} Evento</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <input value={form.title || ""} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Título *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif font-bold text-[14px] focus:border-ndfm-gold outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <MiniCalendarPicker value={form.date} onChange={(d) => setForm({ ...form, date: d })} label="Fecha *" />
                <input value={form.time || ""} onChange={e => setForm({ ...form, time: e.target.value })} placeholder="Hora (ej: 7:00 PM)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              <input value={form.location || ""} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Lugar" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              <textarea value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none" />
              <div>
                {form.image_url && <img src={form.image_url} className="h-20 w-full object-cover rounded-xl mb-2 border border-white/10" />}
                <label className="flex items-center justify-center gap-2 w-full bg-black/30 border border-white/15 rounded-xl py-3 cursor-pointer hover:bg-white/5">
                  <span className="font-sans text-[12px] font-bold text-white">📷 Imagen</span>
                  <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                    const file = e.target.files[0]; if (!file) return;
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });
                    setForm({ ...form, image_url: file_url });
                  }} />
                </label>
                <AiImageGenerator onImageGenerated={(url) => setForm({ ...form, image_url: url })} contextHint="church event promotional image" />
              </div>
              <button onClick={handleSave} disabled={saving || !form.title || !form.date}
                className="w-full py-3 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Save size={15} /> {form.id ? "Guardar" : "Crear Evento"}</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}