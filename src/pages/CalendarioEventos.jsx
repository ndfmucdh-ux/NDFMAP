import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, X, Calendar, MapPin, Clock, Star, QrCode, Edit, Trash2, Search, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, parseISO, isToday, compareAsc } from "date-fns";
import { useAuth } from "@/lib/AuthContext";
import AiImageGenerator from "../components/AiImageGenerator";
import AiEventCreator from "../components/admin/AiEventCreator";
import GoogleCalendarFeed from "../components/calendar/GoogleCalendarFeed";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const ES_DAYS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const ES_WEEKDAYS_LONG = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];

const STATIC_EVENTS = [
  { id: "s1", title: "Noche de Adoración", category: "Adoración", date: "2026-04-12", time: "7:00 PM", location: "Santuario Principal", description: "Una noche especial de alabanza y adoración para toda la familia.", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", featured: true },
  { id: "s2", title: "Retiro de Jóvenes NDFM", category: "Jóvenes", date: "2026-04-19", time: "Sábado todo el día", location: "Camp Lake Michigan", description: "Un retiro transformador para los jóvenes.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", featured: true },
  { id: "s3", title: "Conferencia de Familia", category: "Familia", date: "2026-04-26", time: "10:00 AM – 5:00 PM", location: "Salón Multiusos", description: "Un día dedicado a fortalecer el hogar con principios bíblicos.", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80", featured: true },
  { id: "s4", title: "Bautismos NDFM", category: "Celebración", date: "2026-05-03", time: "11:00 AM", location: "Santuario Principal", description: "Celebramos con quienes dan el paso de declarar públicamente su fe.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80" },
  { id: "s5", title: "Estudio Bíblico Intensivo", category: "Discipulado", date: "2026-05-10", time: "9:00 AM – 1:00 PM", location: "Salón de Clases A", description: "Profundiza en la Palabra con nuestros líderes.", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80" },
  { id: "s6", title: "Noche de Parejas", category: "Matrimonios", date: "2026-05-17", time: "7:00 PM", location: "Salón Principal", description: "Una velada especial para fortalecer tu matrimonio.", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80" },
];

const CATEGORIES = ["Todos", "Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios", "General"];
const CAT_COLORS = { "Adoración": "from-purple-500 to-indigo-600", "Jóvenes": "from-cyan-500 to-blue-600", "Familia": "from-amber-500 to-orange-600", "Celebración": "from-pink-500 to-rose-600", "Discipulado": "from-emerald-500 to-teal-600", "Matrimonios": "from-red-500 to-pink-600", "General": "from-slate-500 to-gray-600" };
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
      nombre: user.full_name || user.email,
      email: user.email,
      evento: ev.title,
      personas: 1,
      notas: `Fecha: ${ev.date} | Hora: ${ev.time || ''} | Lugar: ${ev.location || ''}`
    });
    setRegisteredEvents(prev => [...prev, ev.id]);
    setRegistering(null);
    toast.success(`¡Te registraste en "${ev.title}"!`);
  };

  useEffect(() => {
    if (user) {
      base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 100).then(regs => {
        const names = regs.map(r => r.evento);
        // match registered event names to current events
        setRegisteredEvents(prev => prev); // will be matched below after allEvents load
        // store names for matching
        window.__registeredEventNames = names;
      }).catch(() => {});
    }
  }, [user]);

  const allEvents = [...entityEvents, ...breezeEvents, ...STATIC_EVENTS];

  // Match registration names to event IDs
  useEffect(() => {
    if (window.__registeredEventNames && allEvents.length > 0) {
      const names = window.__registeredEventNames;
      const ids = allEvents.filter(e => names.includes(e.title)).map(e => e.id);
      if (ids.length > 0) setRegisteredEvents(ids);
    }
  }, [entityEvents, breezeEvents]);

  const googleCalUrl = (ev) => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title)}&details=${encodeURIComponent(ev.description||'')}&location=${encodeURIComponent(ev.location||'')}&dates=${(ev.date||'').replace(/-/g,'')}/${(ev.date||'').replace(/-/g,'')}`;

  useEffect(() => {
    base44.entities.Evento.list("-date", 2500).then(setEntityEvents).catch(() => {});
    // Fetch Breeze/Tithe.ly calendar events
    base44.functions.invoke("fetchBreezeCalendar", {}).then(res => {
      if (res.data?.events) {
        setBreezeEvents(res.data.events.map((e, i) => ({ ...e, id: `breeze_${i}`, image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80" })));
      }
    }).catch(() => {});
  }, []);

  const filtered = allEvents.filter(e => {
    const catMatch = activeCategory === "Todos" || e.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const searchMatch = !searchQuery || (e.title||'').toLowerCase().includes(q) || (e.description||'').toLowerCase().includes(q);
    return catMatch && searchMatch;
  }).sort((a, b) => { try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; } });

  // Split into featured and upcoming
  const featured = filtered.filter(e => e.featured).slice(0, 3);
  const upcoming = filtered.slice(0, 12);

  const handleSave = async () => {
    if (!formData.title || !formData.date) return;
    setSaving(true);
    let finalImageUrl = formData.image_url;
    if (selectedImage) {
      try { const res = await base44.integrations.Core.UploadFile({ file: selectedImage }); finalImageUrl = res.file_url; } catch(e) {}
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

  // Calendar logic
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);
  const monthLabel = `${ES_MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  const getEventsForDay = (day) => allEvents.filter(ev => { try { return ev.date.split('T')[0] === format(day, "yyyy-MM-dd"); } catch { return false; } });
  const dayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Calendario" />

      {/* Immersive Hero */}
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="calendario-eventos" icon={Calendar} defaultTag="PRÓXIMOS EVENTOS" defaultTitle="Calendario de Eventos" defaultSubtitle="Únete a lo que el Padre está haciendo en nuestra comunidad." defaultImage="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80" />
      </div>

      {/* Featured Events Carousel */}
      {view === "tiles" && featured.length > 0 && (
        <div className="bg-gradient-to-b from-ndfm-deeper to-ndfm-dark py-10 px-6 lg:px-20 -mt-6 relative z-10">
          <div className="max-w-[1200px] mx-auto">
            <h2 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-6">✦ EVENTOS DESTACADOS</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {featured.map((ev, i) => (
                <motion.div key={ev.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
                  onClick={() => setSelectedEvent(ev)}
                  className="relative h-[320px] rounded-[2rem] overflow-hidden cursor-pointer group shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
                  <img src={ev.image_url || ev.image} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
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
                    <div className="mt-4 flex items-center gap-3">
                      <span className="bg-white/20 backdrop-blur-md text-white font-sans font-bold text-[11px] px-4 py-1.5 rounded-full border border-white/20">
                        {ev.date}
                      </span>
                    </div>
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
              <button onClick={() => setView("tiles")} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all ${view === "tiles" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>
                🗂 Eventos
              </button>
              <button onClick={() => setView("calendar")} className={`flex items-center gap-2 font-sans text-[12px] font-semibold px-5 py-2 rounded-full border transition-all ${view === "calendar" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/55 border-white/20 hover:border-white/40"}`}>
                <Calendar size={13} /> Calendario
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar evento..." className="pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-full text-white font-sans text-[12px] w-[180px] focus:outline-none focus:border-ndfm-gold" />
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <button onClick={() => setShowAiCreator(true)} className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-sans font-bold text-[12px] px-5 py-2 rounded-full shadow-lg hover:brightness-110 transition-all">
                    <Sparkles size={14} /> IA
                  </button>
                  <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                    <Plus size={14} /> Agregar
                  </button>
                </div>
              )}
            </div>
          </div>
          {view === "tiles" && (
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/55 border-white/20 hover:border-white/40"}`}>
                  {cat}
                </button>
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
                {upcoming.map((ev, i) => {
                  let d;
                  try { d = parseISO(ev.date); } catch { d = new Date(); }
                  const catGrad = CAT_COLORS[ev.category] || CAT_COLORS.General;
                  return (
                    <motion.div key={ev.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      onClick={() => setSelectedEvent(ev)}
                      className="group bg-ndfm-surface border border-white/8 rounded-[1.5rem] overflow-hidden cursor-pointer hover:border-[rgba(209,171,92,0.4)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.3)] transition-all duration-500 relative">
                      <div className="relative h-[200px] overflow-hidden">
                        <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
                        {/* Date Badge */}
                        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 text-center shadow-lg min-w-[60px]">
                          <p className="font-sans text-[10px] font-bold text-ndfm-gold-deep uppercase leading-none">{ES_MONTHS[d.getMonth()]?.slice(0,3)}</p>
                          <p className="font-serif font-black text-ndfm-dark text-[28px] leading-none mt-0.5">{d.getDate()}</p>
                        </div>
                        <div className={`absolute top-4 right-4 bg-gradient-to-r ${catGrad} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg`}>
                          {ev.category}
                        </div>
                        {isAdmin && !ev.id.startsWith("s") && (
                          <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <button onClick={(e) => { e.stopPropagation(); openEdit(ev); }} className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg"><Edit size={13}/></button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(ev.id); }} className="w-8 h-8 bg-red-500/90 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg"><Trash2 size={13}/></button>
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="font-serif font-bold text-white text-[20px] mb-3 group-hover:text-ndfm-gold transition-colors leading-tight">{ev.title}</h3>
                        <div className="space-y-2 mb-4">
                          {ev.time && <p className="flex items-center gap-2 font-sans text-[12px] text-white/60"><Clock size={13} className="text-ndfm-gold shrink-0" /> {ev.time}</p>}
                          {ev.location && <p className="flex items-center gap-2 font-sans text-[12px] text-white/60"><MapPin size={13} className="text-ndfm-gold shrink-0" /> {ev.location}</p>}
                        </div>
                        {ev.description && <p className="font-sans text-[13px] text-white/40 line-clamp-2 leading-relaxed">{ev.description}</p>}
                        <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
                          <button onClick={(e) => { e.stopPropagation(); handleRegister(ev); }} disabled={registering === ev.id || registeredEvents.includes(ev.id)}
                            className={`font-sans text-[12px] font-bold px-4 py-1.5 rounded-full transition-all ${registeredEvents.includes(ev.id) ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark'}`}>
                            {registering === ev.id ? '...' : registeredEvents.includes(ev.id) ? '✓ Registrado' : 'Registrarme'}
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setQrData({ url: `${window.location.origin}/calendario?evento=${ev.id}`, title: ev.title }); }} className="p-2 text-white/30 hover:text-ndfm-gold transition-colors"><QrCode size={16}/></button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Calendar View — Redesigned */}
      {view === "calendar" && (
        <div className="py-12 px-6 lg:px-20">
          <div className="max-w-[1100px] mx-auto">
            {/* Month Nav */}
            <div className="flex items-center justify-between mb-8 bg-ndfm-surface rounded-2xl p-4 border border-white/8">
              <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-3 rounded-xl bg-white/5 hover:bg-ndfm-gold/20 text-white/60 hover:text-ndfm-gold transition-all"><ChevronLeft size={20} /></button>
              <div className="text-center">
                <h2 className="font-serif font-black text-white text-[28px] capitalize">{monthLabel}</h2>
                <p className="font-sans text-[11px] text-white/40 mt-1">{allEvents.filter(ev => { try { const d = parseISO(ev.date); return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear(); } catch { return false; } }).length} eventos este mes</p>
              </div>
              <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-3 rounded-xl bg-white/5 hover:bg-ndfm-gold/20 text-white/60 hover:text-ndfm-gold transition-all"><ChevronRight size={20} /></button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-3">
              {ES_DAYS.map(d => <div key={d} className="text-center font-sans text-[11px] font-bold text-ndfm-gold/60 uppercase tracking-wider py-2">{d}</div>)}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} className="min-h-[90px] lg:min-h-[110px]" />)}
              {days.map(day => {
                const dayEvts = getEventsForDay(day);
                const isSelected = selectedDay && isSameDay(day, selectedDay);
                const todayFlag = isToday(day);
                return (
                  <button key={day.toISOString()} onClick={() => setSelectedDay(isSelected ? null : day)}
                    className={`min-h-[90px] lg:min-h-[110px] rounded-xl p-2 flex flex-col items-start text-left transition-all duration-300 border relative overflow-hidden
                      ${isSelected ? "bg-ndfm-gold/15 border-ndfm-gold shadow-[0_0_30px_rgba(209,171,92,0.15)] scale-[1.03] z-10" :
                        todayFlag ? "bg-ndfm-gold/8 border-ndfm-gold/40" :
                        dayEvts.length > 0 ? "bg-ndfm-surface border-white/10 hover:border-ndfm-gold/30 hover:bg-white/5" : "bg-ndfm-surface/30 border-white/5 hover:bg-white/5"
                      }`}>
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className={`font-sans text-[13px] font-bold ${todayFlag ? "bg-ndfm-gold text-ndfm-dark w-7 h-7 rounded-full flex items-center justify-center" : isSelected ? "text-ndfm-gold" : "text-white/60"}`}>
                        {format(day, "d")}
                      </span>
                    </div>
                    <div className="w-full flex-1 flex flex-col gap-1 overflow-hidden">
                      {dayEvts.slice(0, 2).map((ev, idx) => (
                        <div key={idx} className={`w-full bg-gradient-to-r ${CAT_COLORS[ev.category] || CAT_COLORS.General} rounded-md px-1.5 py-0.5 text-[8px] lg:text-[9px] text-white font-sans font-bold truncate shadow-sm`}>
                          {ev.title}
                        </div>
                      ))}
                      {dayEvts.length > 2 && <span className="text-[8px] text-ndfm-gold font-bold">+{dayEvts.length - 2} más</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Day Detail Panel */}
            <AnimatePresence>
              {selectedDay && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="mt-8 bg-gradient-to-br from-ndfm-surface to-[#1A1714] border border-[rgba(209,171,92,0.25)] rounded-[2rem] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-1">DETALLE DEL DÍA</p>
                      <h3 className="font-serif font-black text-white text-[24px] capitalize">
                        {ES_WEEKDAYS_LONG[selectedDay.getDay()]}, {selectedDay.getDate()} de {ES_MONTHS[selectedDay.getMonth()]}
                      </h3>
                    </div>
                    {isAdmin && (
                      <button onClick={() => { setFormData({ ...EMPTY_FORM, date: format(selectedDay, "yyyy-MM-dd") }); setShowForm(true); }} className="flex items-center gap-1.5 font-sans text-[12px] font-bold text-ndfm-dark bg-ndfm-gold px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                        <Plus size={14} /> Agregar Evento
                      </button>
                    )}
                  </div>
                  {dayEvents.length === 0 ? (
                    <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                      <Calendar size={32} className="text-white/15 mx-auto mb-3" />
                      <p className="font-serif text-white/40 text-[15px]">No hay eventos programados para este día.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {dayEvents.map(ev => (
                        <div key={ev.id} onClick={() => setSelectedEvent(ev)} className="flex gap-5 items-start p-5 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-all border border-white/5 hover:border-ndfm-gold/20 group">
                          {(ev.image_url || ev.image) && (
                            <img src={ev.image_url || ev.image} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0 hidden sm:block" />
                          )}
                          <div className="flex-1">
                            <div className={`inline-flex bg-gradient-to-r ${CAT_COLORS[ev.category] || CAT_COLORS.General} text-white font-sans text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2`}>
                              {ev.category}
                            </div>
                            <h4 className="font-serif font-bold text-white text-[17px] mb-1 group-hover:text-ndfm-gold transition-colors">{ev.title}</h4>
                            <p className="font-sans text-[12px] text-white/50">{ev.time}{ev.location ? ` · ${ev.location}` : ""}</p>
                          </div>
                          {isAdmin && !ev.id.startsWith("s") && (
                            <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={(e) => { e.stopPropagation(); openEdit(ev); }} className="p-2 bg-white/10 rounded-lg text-white/50 hover:text-ndfm-gold"><Edit size={14}/></button>
                              <button onClick={(e) => { e.stopPropagation(); handleDelete(ev.id); }} className="p-2 bg-red-500/10 rounded-lg text-red-400 hover:text-red-300"><Trash2 size={14}/></button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Event Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[560px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">{editingId ? "Editar" : "Nuevo"} Evento</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título del evento *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
                <input value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} placeholder="Hora (ej: 7:00 PM)" className="px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
              </div>
              <input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="Lugar" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
              <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none">
                {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
              </select>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Descripción" rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold resize-none outline-none" />
              <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} className="accent-ndfm-gold w-4 h-4" /><span className="font-sans text-[13px] text-white/70">Marcar como destacado</span></label>
              <input value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} placeholder="URL de imagen" className="w-full px-4 py-3 font-sans text-[12px] text-white bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold outline-none" />
              <select value={recurrence} onChange={e => setRecurrence(e.target.value)} disabled={!!editingId} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none">
                <option value="none">Sin repetición</option><option value="weekly">Semanal</option><option value="monthly">Mensual</option>
              </select>
              <input type="file" accept="image/*" onChange={e => setSelectedImage(e.target.files[0])} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="church event promotional image" />
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 py-3 rounded-full border border-white/15 font-sans font-bold text-[13px] text-white/55 hover:border-white/30">Cancelar</button>
                <button onClick={handleSave} disabled={saving || !formData.title || !formData.date} className="flex-1 py-3 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                  {saving ? "Guardando..." : editingId ? "Actualizar" : "Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[150] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setSelectedEvent(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl max-w-[600px] w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            {(selectedEvent.image_url || selectedEvent.image) && (
              <div className="h-52 w-full relative shrink-0">
                <img src={selectedEvent.image_url || selectedEvent.image} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
                <button onClick={() => setSelectedEvent(null)} className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white"><X size={18}/></button>
              </div>
            )}
            <div className="p-8 overflow-y-auto space-y-6">
              <div>
                <div className={`inline-flex bg-gradient-to-r ${CAT_COLORS[selectedEvent.category] || CAT_COLORS.General} text-white font-sans text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3`}>{selectedEvent.category}</div>
                <h3 className="font-serif font-black text-white text-[28px] mb-3">{selectedEvent.title}</h3>
                <div className="flex flex-wrap gap-4 font-sans text-[13px] text-white/70">
                  <span className="flex items-center gap-1.5"><Calendar size={14} className="text-ndfm-gold" /> {selectedEvent.date} {selectedEvent.time}</span>
                  {selectedEvent.location && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-ndfm-gold" /> {selectedEvent.location}</span>}
                </div>
              </div>
              {selectedEvent.description && <p className="font-serif text-[15px] text-white/80 leading-relaxed">{selectedEvent.description}</p>}
              <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
                <button onClick={() => { handleRegister(selectedEvent); }} disabled={registering === selectedEvent.id || registeredEvents.includes(selectedEvent.id)}
                  className={`flex justify-center items-center gap-2 py-3.5 rounded-full font-sans font-bold text-[13px] transition-all ${registeredEvents.includes(selectedEvent.id) ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-ndfm-gold text-ndfm-dark shadow-gold hover:bg-ndfm-gold-light'}`}>
                  {registering === selectedEvent.id ? 'Registrando...' : registeredEvents.includes(selectedEvent.id) ? '✓ Ya estás registrado' : 'Registrarme'}
                </button>
                <div className="flex gap-3">
                  <a href={googleCalUrl(selectedEvent)} target="_blank" rel="noopener noreferrer" className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full border border-ndfm-gold/40 text-ndfm-gold font-sans font-bold text-[12px] hover:bg-ndfm-gold hover:text-ndfm-dark transition-all"><Calendar size={14} /> Google Cal</a>
                  <button onClick={() => { setQrData({ url: `${window.location.origin}/calendario?evento=${selectedEvent.id}`, title: selectedEvent.title }); setSelectedEvent(null); }} className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full border border-white/20 text-white/60 font-sans font-bold text-[12px] hover:border-ndfm-gold/40 hover:text-ndfm-gold transition-all"><QrCode size={14} /> Compartir QR</button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* QR Modal */}
      {qrData && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">Escanea o comparte este código</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <button onClick={() => { navigator.clipboard.writeText(qrData.url); alert("Enlace copiado"); }} className="w-full bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all mb-2">Copiar Enlace</button>
            <button onClick={() => setQrData(null)} className="w-full text-white/40 hover:text-white font-sans text-[12px] py-2">Cerrar</button>
          </div>
        </div>
      )}

      {/* Google Calendar Feed */}
      <div className="py-10 px-6 lg:px-20">
        <div className="max-w-[1200px] mx-auto">
          <GoogleCalendarFeed />
        </div>
      </div>

      {showAiCreator && (
        <AiEventCreator
          onCreated={(ev) => { setEntityEvents(prev => [ev, ...prev]); setShowAiCreator(false); toast.success("¡Evento creado con IA!"); }}
          onClose={() => setShowAiCreator(false)}
        />
      )}

      <Footer />
    </div>
  );
}