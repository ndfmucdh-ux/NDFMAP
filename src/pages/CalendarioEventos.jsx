import Footer from "../components/Footer";
import PageHero from "../components/shared/PageHero";
import { useState, useEffect, useMemo } from "react";
import { Plus, Calendar, Search, Sparkles, Star, Clock, MapPin, Edit, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format, parseISO, addMonths, compareAsc } from "date-fns";
import { useAuth } from "@/lib/AuthContext";
import AiEventCreator from "../components/admin/AiEventCreator";
import GoogleCalendarFeed from "../components/calendar/GoogleCalendarFeed";
import EventCheckinQR from "../components/calendar/EventCheckinQR";
import EventTileCard from "../components/calendar/EventTileCard";
import EventDetailModal from "../components/calendar/EventDetailModal";
import CalendarGridView from "../components/calendar/CalendarGridView";
import EventFormModal from "../components/calendar/EventFormModal";
import { motion } from "framer-motion";
import { toast } from "sonner";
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
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [view, setView] = useState("tiles");
  const [activeCategory, setActiveCategory] = useState("Todos");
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
  const [searchQuery, setSearchQuery] = useState("");
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [registering, setRegistering] = useState(null);
  const [breezeEvents, setBreezeEvents] = useState([]);
  const [showAiCreator, setShowAiCreator] = useState(false);

  const handleRegister = async (ev) => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    if (registeredEvents.includes(ev.id)) return;
    setRegistering(ev.id);
    await base44.entities.RegistroEvento.create({
      nombre: user.full_name || user.email, email: user.email, evento: ev.title, personas: 1,
      notas: `Fecha: ${ev.date} | Hora: ${ev.time || ''} | Lugar: ${ev.location || ''}`
    });
    setRegisteredEvents(prev => [...prev, ev.id]);
    setRegistering(null);
    toast.success(`¡Te registraste en "${ev.title}"!`);
  };

  useEffect(() => {
    if (user) {
      base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 100).then(regs => {
        window.__registeredEventNames = regs.map(r => r.evento);
      }).catch(() => {});
    }
  }, [user]);

  const allEvents = useMemo(() => [...entityEvents, ...breezeEvents, ...STATIC_EVENTS], [entityEvents, breezeEvents]);

  useEffect(() => {
    if (window.__registeredEventNames && allEvents.length > 0) {
      const ids = allEvents.filter(e => window.__registeredEventNames.includes(e.title)).map(e => e.id);
      if (ids.length > 0) setRegisteredEvents(ids);
    }
  }, [allEvents]);

  useEffect(() => {
    base44.entities.Evento.list("-date", 2500).then(setEntityEvents).catch(() => {});
    base44.functions.invoke("fetchBreezeCalendar", {}).then(res => {
      if (res.data?.events) {
        setBreezeEvents(res.data.events.map((e, i) => ({ ...e, id: `breeze_${i}`, image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" })));
      }
    }).catch(() => {});
  }, []);

  const filtered = useMemo(() => allEvents.filter(e => {
    const catMatch = activeCategory === "Todos" || e.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const searchMatch = !searchQuery || (e.title||'').toLowerCase().includes(q) || (e.description||'').toLowerCase().includes(q);
    return catMatch && searchMatch;
  }).sort((a, b) => { try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; } }), [allEvents, activeCategory, searchQuery]);

  const featured = filtered.filter(e => e.featured).slice(0, 3);
  const upcoming = filtered.slice(0, 12);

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

      {/* Featured */}
      {view === "tiles" && featured.length > 0 && (
        <div className="bg-gradient-to-b from-ndfm-deeper to-ndfm-dark py-10 px-6 lg:px-20 -mt-6 relative z-10">
          <div className="max-w-[1200px] mx-auto">
            <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-6">✦ EVENTOS DESTACADOS</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {featured.map((ev, i) => (
                <motion.div key={ev.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
                  onClick={() => setSelectedEvent(ev)}
                  className="relative h-[320px] rounded-[2rem] overflow-hidden cursor-pointer group shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
                  <img src={ev.image_url || ev.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    <div className={`inline-flex items-center self-start gap-1.5 bg-gradient-to-r ${CAT_COLORS[ev.category] || CAT_COLORS.General} text-white font-sans text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3 shadow-lg`}>
                      <Star size={10} className="fill-current" /> {ev.category}
                    </div>
                    <h3 className="font-serif font-black text-white text-[24px] leading-tight mb-2 group-hover:text-ndfm-gold transition-colors">{ev.title}</h3>
                    <div className="flex items-center gap-4 font-sans text-[12px] text-white/70">
                      <span className="flex items-center gap-1"><Clock size={12} /> {ev.time}</span>
                      {ev.location && <span className="flex items-center gap-1"><MapPin size={12} /> {ev.location}</span>}
                    </div>
                    <span className="mt-4 bg-white/20 backdrop-blur-md text-white font-sans font-bold text-[11px] px-4 py-1.5 rounded-full border border-white/20 self-start">{ev.date}</span>
                  </div>
                  {isAdmin && !ev.id.startsWith("s") && (
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                      <button onClick={(e) => { e.stopPropagation(); openEdit(ev); }} className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white"><Edit size={14}/></button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(ev.id); }} className="w-8 h-8 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500"><Trash2 size={14}/></button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="bg-ndfm-dark py-6 px-6 lg:px-20 border-b border-white/5 sticky top-[72px] z-30">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div className="flex gap-2">
              <button onClick={() => setView("tiles")} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all ${view === "tiles" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>🗂 Eventos</button>
              <button onClick={() => setView("calendar")} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all ${view === "calendar" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}><Calendar size={13} /> Calendario</button>
            </div>
            <div className="flex items-center gap-3">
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
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/55 border-white/20 hover:border-white/40"}`}>{cat}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tiles View */}
      {view === "tiles" && (
        <div className="py-16 px-6 lg:px-20">
          <div className="max-w-[1200px] mx-auto">
            {upcoming.length === 0 ? (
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
        <CalendarGridView allEvents={allEvents} currentDate={currentDate} setCurrentDate={setCurrentDate} selectedDay={selectedDay} setSelectedDay={setSelectedDay} isAdmin={isAdmin}
          onSelectEvent={setSelectedEvent} onEdit={openEdit} onDelete={handleDelete} onAddEvent={(date) => { setFormData({ ...EMPTY_FORM, date }); setShowForm(true); }} />
      )}

      <EventFormModal show={showForm} formData={formData} setFormData={setFormData} editingId={editingId} recurrence={recurrence} setRecurrence={setRecurrence} saving={saving} selectedImage={selectedImage} setSelectedImage={setSelectedImage} onSave={handleSave} onClose={() => setShowForm(false)} />
      <EventDetailModal event={selectedEvent} registering={registering} registeredEvents={registeredEvents} onClose={() => setSelectedEvent(null)} onRegister={handleRegister} onQr={setQrData} />
      {qrData && <EventCheckinQR event={qrData} onClose={() => setQrData(null)} />}

      <div className="py-10 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto"><GoogleCalendarFeed /></div>
      </div>

      {showAiCreator && <AiEventCreator onCreated={(ev) => { setEntityEvents(prev => [ev, ...prev]); setShowAiCreator(false); toast.success("¡Evento creado con IA!"); }} onClose={() => setShowAiCreator(false)} />}
      <Footer />
    </div>
  );
}