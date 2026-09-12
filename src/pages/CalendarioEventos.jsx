import PageHero from "../components/shared/PageHero";
import { useState, useEffect, useMemo } from "react";
import { Plus, Calendar, Search, Sparkles, Star, Clock, MapPin, Edit, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format, parseISO, addMonths, compareAsc } from "date-fns";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import AiEventCreator from "../components/admin/AiEventCreator";
import GoogleCalendarFeed from "../components/calendar/GoogleCalendarFeed";
import EventCheckinQR from "../components/calendar/EventCheckinQR";
import EventTileCard from "../components/calendar/EventTileCard";
import EventDetailModal from "../components/calendar/EventDetailModal";
import CalendarGridView from "../components/calendar/CalendarGridView";
import EventFormModal from "../components/calendar/EventFormModal";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from 'react-router-dom';
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const STATIC_EVENTS = [
  { id: "s1", title: "Noche de Adoración", category: "Adoración", date: "2026-04-12", time: "7:00 PM", location: "Santuario Principal", description: "Una noche especial de alabanza y adoración para toda la familia.", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", featured: true },
  { id: "s2", title: "Retiro de Jóvenes NDFM", category: "Jóvenes", date: "2026-04-19", time: "Sábado todo el día", location: "Camp Lake Michigan", description: "Un retiro transformador para los jóvenes.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", featured: true },
  { id: "s3", title: "Conferencia de Familia", category: "Familia", date: "2026-04-26", time: "10:00 AM – 5:00 PM", location: "Salón Multiusos", description: "Un día dedicado a fortalecer el hogar con principios bíblicos.", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80", featured: true },
  { id: "s4", title: "Bautismos NDFM", category: "Celebración", date: "2026-05-03", time: "11:00 AM", location: "Santuario Principal", description: "Celebramos con quienes dan el paso de declarar públicamente su fe.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { id: "s5", title: "Estudio Bíblico Intensivo", category: "Discipulado", date: "2026-05-10", time: "9:00 AM – 1:00 PM", location: "Salón de Clases A", description: "Profundiza en la Palabra con nuestros líderes.", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80" },
  { id: "s6", title: "Noche de Parejas", category: "Matrimonios", date: "2026-05-17", time: "7:00 PM", location: "Salón Principal", description: "Una velada especial para fortalecer tu matrimonio.", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
];

const CATEGORIES = ["Todos", "Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios", "General", "Breeze", "Iglesia"];
const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "General": "from-slate-500 to-gray-600", "Breeze": "from-blue-500 to-indigo-500", "Iglesia": "from-teal-500 to-cyan-600" };
const EMPTY_FORM = { title: "", description: "", date: "", time: "", location: "", category: "General", image_url: "", featured: false };

export default function CalendarioEventos() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [view, setView] = useState("tiles");
  const [activeCategory, setActiveCategory] = useState(() => new URLSearchParams(window.location.search).get('cat') || 'Todos');
  const categoryGroups = { escuelas_ministerios: ['Discipulado', 'Escuela'], eventos_especiales: ['Celebración', 'General', 'Adoración'], escuela_matrimonios: ['Matrimonios'], escuela_dimensiones: ['Discipulado'], fellowship: ['Familia', 'General'], meet_ministries: ['General'] };
  const [entityEvents, setEntityEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [recurrence, setRecurrence] = useState("none");
  const [qrData, setQrData] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState(() => new URLSearchParams(window.location.search).get('evento') || '');
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [registrationRecords, setRegistrationRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [registering, setRegistering] = useState(null);
  const [breezeEvents, setBreezeEvents] = useState([]);
  const [showAiCreator, setShowAiCreator] = useState(false);

  const handleRegister = ev => {
    navigate(`/calendario?area=reservar&evento=${encodeURIComponent(ev.title)}&evento_id=${encodeURIComponent(ev.id)}`);
  };

  useEffect(() => {
    if (user) {
      base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 100).then(regs => {
        setRegistrationRecords(regs.filter(r => r.status !== 'cancelado'));
      }).catch(() => {});
    }
  }, [user]);

  const allEvents = useMemo(() => [...entityEvents, ...breezeEvents], [entityEvents, breezeEvents]);

  useEffect(() => {
    setRegisteredEvents(allEvents.filter(event => registrationRecords.some(record => record.evento_id ? record.evento_id === event.id : record.evento === event.title)).map(event => event.id));
  }, [allEvents, registrationRecords]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([base44.entities.Evento.list('-date', 200), base44.functions.invoke('fetchBreezeCalendar', {})]).then(([local, calendar]) => {
      if (!active) return;
      if (local.status === 'fulfilled') setEntityEvents(local.value);
      else setLoadError('No pudimos cargar los eventos de la iglesia. Vuelve a abrir la agenda para intentarlo nuevamente.');
      if (calendar.status === 'fulfilled') setBreezeEvents((calendar.value.data?.events || []).map(event => ({ ...event, id: `breeze_${event.id || event.date + '_' + event.title}` })));
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => allEvents.filter(e => {
    const catMatch = activeCategory === 'Todos' || e.category === activeCategory || categoryGroups[activeCategory]?.includes(e.category);
    const q = searchQuery.toLowerCase();
    const searchMatch = !searchQuery || (e.title||'').toLowerCase().includes(q) || (e.description||'').toLowerCase().includes(q);
    return catMatch && searchMatch;
  }).sort((a, b) => { try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; } }), [allEvents, activeCategory, searchQuery]);

  const featured = filtered.filter(e => e.featured).slice(0, 3);
  const [timeRange, setTimeRange] = useState('proximos');
  const today = format(new Date(), 'yyyy-MM-dd');
  const upcoming = filtered.filter(e => timeRange === 'todos' || (e.date || '') >= today);

  const handleSave = async () => {
    if (!formData.title || !formData.date) return;
    setSaving(true);
    let finalImageUrl = formData.image_url;
    if (selectedImage) {
      try { const res = await base44.integrations.Core.UploadFile({ file: selectedImage }); finalImageUrl = res.file_url; } catch {}
    }
    const baseEventData = { ...formData, image_url: finalImageUrl };
    if (editingId) {
      const updated = await base44.entities.Evento.update(editingId, baseEventData);
      setEntityEvents(prev => prev.map(e => e.id === editingId ? updated : e));
    } else {
      const eventsToCreate = [baseEventData];
      let cur = parseISO(baseEventData.date);
      for (let i = 1; i < 12; i++) {
        if (recurrence === "weekly") { cur = new Date(cur); cur.setDate(cur.getDate() + 7); eventsToCreate.push({ ...baseEventData, date: format(cur, "yyyy-MM-dd") }); }
        else if (recurrence === "monthly") { cur = addMonths(cur, 1); eventsToCreate.push({ ...baseEventData, date: format(cur, "yyyy-MM-dd") }); }
        else break;
      }
      const created = [];
      for (const evData of eventsToCreate) { created.push(await base44.entities.Evento.create(evData)); }
      setEntityEvents(prev => [...created, ...prev]);
    }
    setShowForm(false); setFormData(EMPTY_FORM); setEditingId(null); setSelectedImage(null); setRecurrence("none"); setSaving(false);
  };

  const handleDelete = async (id) => { if (!confirm("¿Eliminar este evento?")) return; await base44.entities.Evento.delete(id); setEntityEvents(prev => prev.filter(e => e.id !== id)); };
  const openEdit = (ev) => { setEditingId(ev.id); setFormData({ title: ev.title||"", description: ev.description||"", date: ev.date||"", time: ev.time||"", location: ev.location||"", category: ev.category||"General", image_url: ev.image_url||ev.image||"", featured: ev.featured||false }); setRecurrence("none"); setSelectedImage(null); setShowForm(true); };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero pageId="calendario-eventos" icon={Calendar} tag="PRÓXIMOS EVENTOS" title="Calendario de Eventos" subtitle="Únete a lo que el Padre está haciendo en nuestra comunidad." image="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" mobileTitle="Calendario" />

      <div className="px-6 lg:px-20 max-w-[1200px] mx-auto pt-8 -mb-4 relative z-10">
        <MinistryDailyQuest ministryId="calendario" questTitle="Participa Hoy" questDescription="Regístrate a un evento o invita a alguien a asistir contigo" xpReward={20} />
      </div>

      {/* Controls Bar */}
      <div className="bg-ndfm-dark py-6 px-6 lg:px-20 border-b border-white/5 sticky top-[72px] z-30">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div className="flex gap-2">
              <button onClick={() => setView("tiles")} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all ${view === "tiles" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>🗂 Eventos</button>
              <button onClick={() => setView("calendar")} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all ${view === "calendar" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}><Calendar size={13} /> Calendario</button>
            </div>
            <div className="flex items-center gap-3">
              <select aria-label="Periodo de eventos" value={timeRange} onChange={e => setTimeRange(e.target.value)} className="min-h-11 rounded-xl px-3 border border-calm-line bg-calm-paper text-calm-ink text-sm"><option value="proximos">Próximos</option><option value="todos">Todos, incluidos anteriores</option></select>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar evento..." className="pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-full text-white font-sans text-[12px] w-[180px] focus:outline-none focus:border-ndfm-gold" />
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <button onClick={() => setShowAiCreator(true)} className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-sans font-bold text-[12px] px-5 py-2 rounded-full shadow-lg hover:brightness-110 transition-all"><Sparkles size={14} /> IA</button>
                  <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all"><Plus size={14} /> Agregar</button>
                </div>
              )}
            </div>
          </div>
          {view === "tiles" && (
            <label className="flex flex-wrap items-center gap-3 text-sm text-calm-muted">Categoría
              <select value={activeCategory} onChange={e => setActiveCategory(e.target.value)} className="min-h-11 rounded-xl border border-calm-line bg-calm-paper px-4 text-calm-ink">
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                <optgroup label="Escuelas y encuentros">
                  <option value="escuelas_ministerios">Escuelas de ministerios</option><option value="eventos_especiales">Eventos especiales</option><option value="escuela_matrimonios">Escuela para matrimonios</option><option value="escuela_dimensiones">Escuela Dimensiones</option><option value="fellowship">Encuentros de hombres y mujeres</option><option value="meet_ministries">Conoce los ministerios</option>
                </optgroup>
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Tiles View */}
      {view === "tiles" && (
        <div className="py-16 px-6 lg:px-20">
          <div className="max-w-[1200px] mx-auto">
            {loadError && <p role="alert" className="text-destructive text-sm pb-4">{loadError}</p>}
            {loading ? <p role="status" className="text-calm-muted py-10">Cargando encuentros…</p> : upcoming.length === 0 ? (
              <div className="text-center py-20"><Calendar size={48} className="text-white/20 mx-auto mb-4" /><p className="font-serif text-white/40 text-[18px]">No hay eventos en esta categoría.</p></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {upcoming.map((ev, i) => (
                  <EventTileCard key={ev.id} ev={ev} i={i} isAdmin={isAdmin} registering={registering} registeredEvents={registeredEvents} catColors={CAT_COLORS}
                    onSelect={setSelectedEvent} onRegister={handleRegister} onEdit={openEdit} onDelete={handleDelete} onQr={setQrData} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Calendar View */}
      {view === "calendar" && (
        <CalendarGridView allEvents={filtered} currentDate={currentDate} setCurrentDate={setCurrentDate} selectedDay={selectedDay} setSelectedDay={setSelectedDay} isAdmin={isAdmin}
          onSelectEvent={setSelectedEvent} onEdit={openEdit} onDelete={handleDelete} onAddEvent={(date) => { setFormData({ ...EMPTY_FORM, date }); setShowForm(true); }} />
      )}

      <EventFormModal show={showForm} formData={formData} setFormData={setFormData} editingId={editingId} recurrence={recurrence} setRecurrence={setRecurrence} saving={saving} selectedImage={selectedImage} setSelectedImage={setSelectedImage} onSave={handleSave} onClose={() => setShowForm(false)} />
      <EventDetailModal event={selectedEvent} registering={registering} registeredEvents={registeredEvents} onClose={() => setSelectedEvent(null)} onRegister={handleRegister} onQr={setQrData} />
      {qrData && <EventCheckinQR event={qrData} onClose={() => setQrData(null)} />}

      <div className="py-10 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto"><GoogleCalendarFeed /></div>
      </div>

      {showAiCreator && <AiEventCreator onCreated={(ev) => { setEntityEvents(prev => [ev, ...prev]); setShowAiCreator(false); toast.success("¡Evento creado con IA!"); }} onClose={() => setShowAiCreator(false)} />}
    </div>
  );
}