import PageHero from "../components/shared/PageHero";
import { useState, useEffect, useMemo } from "react";
import { Plus, Calendar, Search, Sparkles } from "lucide-react";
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
import SelectionSheet from '@/components/ui/SelectionSheet';

import { toast } from "sonner";
import powerSundays from "@/lib/powerSundays";
import { useNavigate } from 'react-router-dom';
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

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

  // One card per event: the same event can arrive from the database, the live Breeze feed and the realtime
  // subscription, so repeats (same id, or same title + date + time) are dropped.
  const allEvents = useMemo(() => {
    const seen = new Set();
    return [...entityEvents, ...breezeEvents, ...powerSundays()].filter(e => {
      const key = `${(e.title || '').trim().toLowerCase()}|${e.date}|${(e.time || '').trim().toLowerCase()}`;
      if (seen.has(e.id) || seen.has(key)) return false;
      seen.add(e.id); seen.add(key);
      return true;
    });
  }, [entityEvents, breezeEvents]);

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

  useEffect(() => base44.entities.Evento.subscribe(({ type, data }) => {
    setEntityEvents(prev => type === 'delete' ? prev.filter(e => e.id !== data.id) : type === 'update' ? prev.map(e => e.id === data.id ? data : e) : prev.some(e => e.id === data.id) ? prev : [data, ...prev]);
  }), []);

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
    if (saving || !formData.title || !formData.date) return;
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
      setEntityEvents(prev => [...created, ...prev.filter(e => !created.some(c => c.id === e.id))]);
    }
    setShowForm(false); setFormData(EMPTY_FORM); setEditingId(null); setSelectedImage(null); setRecurrence("none"); setSaving(false);
  };

  const handleDelete = async (id) => { if (!confirm("¿Eliminar este evento?")) return; await base44.entities.Evento.delete(id); setEntityEvents(prev => prev.filter(e => e.id !== id)); };
  const openEdit = (ev) => { setEditingId(ev.id); setFormData({ title: ev.title||"", description: ev.description||"", date: ev.date||"", time: ev.time||"", location: ev.location||"", category: ev.category||"General", image_url: ev.image_url||ev.image||"", featured: ev.featured||false }); setRecurrence("none"); setSelectedImage(null); setShowForm(true); };

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <PageHero pageId="calendario-eventos" icon={Calendar} tag="PRÓXIMOS EVENTOS" title="Calendario de Eventos" subtitle="Únete a lo que el Padre está haciendo en nuestra comunidad." image="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" mobileTitle="Calendario" />

      <div className="px-6 lg:px-20 max-w-[1200px] mx-auto pt-8 -mb-4 relative z-10">
        <MinistryDailyQuest ministryId="calendario" questTitle="Participa Hoy" questDescription="Regístrate a un evento o invita a alguien a asistir contigo" xpReward={20} />
      </div>

      {/* Controls Bar */}
      <div className="bg-calm-bg py-4 px-4 lg:px-20 border-b border-calm-line sticky top-0 lg:top-[72px] z-30">
        <div className="max-w-[1200px] mx-auto space-y-3">
          <div className="flex items-center gap-3">
            <div role="tablist" className="flex flex-1 sm:flex-none gap-1 p-1 rounded-2xl bg-calm-sand/60">
              {[{ id: "tiles", label: "Eventos" }, { id: "calendar", label: "Calendario" }].map(v => (
                <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)} className={`flex-1 sm:flex-none min-h-11 px-5 rounded-xl font-sans text-[13px] font-semibold transition-colors ${view === v.id ? "bg-calm-sage text-calm-paper" : "text-calm-muted"}`}>{v.label}</button>
              ))}
            </div>
            {isAdmin && (
              <div className="flex gap-2 ml-auto">
                <button onClick={() => setShowAiCreator(true)} aria-label="Crear evento con IA" className="min-h-11 min-w-11 rounded-full border border-calm-line text-calm-muted flex items-center justify-center"><Sparkles size={16} /></button>
                <button onClick={() => setShowForm(true)} aria-label="Agregar evento" className="min-h-11 min-w-11 rounded-full bg-calm-sage text-calm-paper flex items-center justify-center"><Plus size={18} /></button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative basis-full sm:basis-auto sm:flex-1 min-w-0">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-calm-muted" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar evento…" aria-label="Buscar evento" className="w-full min-h-11 pl-10 pr-4 bg-calm-paper border border-calm-line rounded-full text-calm-ink font-sans text-[14px] focus:outline-none focus:border-calm-sage" />
            </div>
            <SelectionSheet label="Periodo de eventos" hideLabel value={timeRange} onChange={setTimeRange} className="flex-1 sm:flex-none min-w-0" options={[{ value: 'proximos', label: 'Próximos' }, { value: 'todos', label: 'Todos' }]} />
            {view === "tiles" && (
              <SelectionSheet label="Categoría" hideLabel value={activeCategory} onChange={setActiveCategory} className="flex-1 sm:flex-none min-w-0" options={[
                ...CATEGORIES.map(cat => ({ value: cat, label: cat })),
                ...[['escuelas_ministerios', 'Escuelas de ministerios'], ['eventos_especiales', 'Eventos especiales'], ['escuela_matrimonios', 'Escuela para matrimonios'], ['escuela_dimensiones', 'Escuela Dimensiones'], ['fellowship', 'Encuentros de hombres y mujeres'], ['meet_ministries', 'Conoce los ministerios']].map(([value, label]) => ({ value, label, group: 'Escuelas y encuentros' }))
              ]} />
            )}
          </div>
        </div>
      </div>

      {/* Tiles View */}
      {view === "tiles" && (
        <div className="py-8 lg:py-16 px-4 lg:px-20">
          <div className="max-w-[1200px] mx-auto">
            {loadError && <p role="alert" className="text-red-600 text-sm pb-4">{loadError}</p>}
            {loading ? <p role="status" className="text-calm-muted py-10 text-center font-sans text-sm">Cargando encuentros…</p> : upcoming.length === 0 ? (
              <div className="text-center py-20"><Calendar size={40} className="text-calm-muted mx-auto mb-4" /><p className="font-serif text-calm-muted text-[17px]">Aún no hay eventos programados.</p></div>
            ) : (
              <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 lg:gap-5">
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