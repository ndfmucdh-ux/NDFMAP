import Nav from "../components/Nav";
import BackButton from "../components/BackButton";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Plus, X, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, parseISO, isToday, compareAsc } from "date-fns";
import { QrCode } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import AiImageGenerator from "../components/AiImageGenerator";

const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const ES_MONTHS_SHORT = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
const ES_DAYS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const ES_WEEKDAYS_LONG = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];

const STATIC_EVENTS = [
  { id: "s1", title: "Noche de Adoración", category: "Adoración", date: "2026-04-12", time: "7:00 PM", location: "Santuario Principal", description: "Una noche especial de alabanza y adoración para toda la familia.", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80", featured: true },
  { id: "s2", title: "Retiro de Jóvenes NDFM", category: "Jóvenes", date: "2026-04-19", time: "Sábado todo el día", location: "Camp Lake Michigan", description: "Un retiro transformador para los jóvenes. Dos días llenos de fe, aventura y comunidad.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80", featured: true },
  { id: "s3", title: "Conferencia de Familia", category: "Familia", date: "2026-04-26", time: "10:00 AM – 5:00 PM", location: "Salón Multiusos", description: "Un día dedicado a fortalecer el hogar con principios bíblicos.", image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=700&q=80", featured: true },
  { id: "s4", title: "Bautismos NDFM", category: "Celebración", date: "2026-05-03", time: "11:00 AM", location: "Santuario Principal", description: "Celebramos con quienes dan el paso de declarar públicamente su fe.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80", featured: false },
  { id: "s5", title: "Estudio Bíblico Intensivo", category: "Discipulado", date: "2026-05-10", time: "9:00 AM – 1:00 PM", location: "Salón de Clases A", description: "Profundiza en la Palabra con nuestros líderes.", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=700&q=80", featured: false },
  { id: "s6", title: "Noche de Parejas", category: "Matrimonios", date: "2026-05-17", time: "7:00 PM", location: "Salón Principal", description: "Una velada especial para fortalecer tu matrimonio en la fe y el amor.", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80", featured: false },
];

const CATEGORIES = ["Todos", "Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios", "General"];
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
  const [recurrence, setRecurrence] = useState("none"); // none, weekly, monthly
  const [visible, setVisible] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const ref = useRef(null);

  const googleCalendarUrl = (ev) => {
    if (!ev) return "#";
    const text = encodeURIComponent(ev.title);
    const details = encodeURIComponent(ev.description || '');
    const location = encodeURIComponent(ev.location || '');
    const dateStr = ev.date ? ev.date.replace(/-/g, '') : '';
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}&location=${location}&dates=${dateStr}/${dateStr}`;
  };

  const outlookCalendarUrl = (ev) => {
    if (!ev) return "#";
    const text = encodeURIComponent(ev.title);
    const details = encodeURIComponent(ev.description || '');
    const location = encodeURIComponent(ev.location || '');
    const dateStr = ev.date || '';
    return `https://outlook.live.com/calendar/0/deeplink/compose?subject=${text}&body=${details}&location=${location}&startdt=${dateStr}T00:00:00&enddt=${dateStr}T23:59:59&allday=true`;
  };

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    base44.entities.Evento.list("-date", 2500).then(setEntityEvents).catch(() => {});
  }, []);

  const allEvents = [...entityEvents, ...STATIC_EVENTS];
  const [showAllEvents, setShowAllEvents] = useState(false);

  const filtered = activeCategory === "Todos" ? allEvents : allEvents.filter(e => e.category === activeCategory);

  const sortedEvents = [...filtered].sort((a, b) => {
    try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; }
  });

  const limitedEvents = sortedEvents.slice(0, 8);

  const groupedEvents = sortedEvents.reduce((acc, ev) => {
    try {
      const d = parseISO(ev.date);
      const monthYear = `${ES_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      if (!acc[monthYear]) acc[monthYear] = [];
      acc[monthYear].push(ev);
    } catch {}
    return acc;
  }, {});

  const handleSave = async () => {
    if (!formData.title || !formData.date) return;
    setSaving(true);
    
    let finalImageUrl = formData.image_url;
    if (selectedImage) {
      try {
        const res = await base44.integrations.Core.UploadFile({ file: selectedImage });
        finalImageUrl = res.file_url;
      } catch (e) {
        console.error("Error al subir imagen:", e);
      }
    }
    
    const baseEventData = { ...formData, image_url: finalImageUrl };
    
    if (editingId) {
      const updated = await base44.entities.Evento.update(editingId, baseEventData);
      setEntityEvents(prev => prev.map(e => e.id === editingId ? updated : e));
    } else {
      // Generar eventos recurrentes básicos
      const eventsToCreate = [];
      eventsToCreate.push(baseEventData);
      
      let currentDateObj = parseISO(baseEventData.date);
      for (let i = 1; i < 12; i++) { // Max 12 repeticiones
        if (recurrence === "weekly") {
           currentDateObj = addMonths(currentDateObj, 0); // Solo para no modificar la variable temporalmente
           currentDateObj.setDate(currentDateObj.getDate() + 7);
           eventsToCreate.push({ ...baseEventData, date: format(currentDateObj, "yyyy-MM-dd") });
        } else if (recurrence === "monthly") {
           currentDateObj = addMonths(currentDateObj, 1);
           eventsToCreate.push({ ...baseEventData, date: format(currentDateObj, "yyyy-MM-dd") });
        } else {
          break;
        }
      }
      
      const createdEvents = [];
      for (const evData of eventsToCreate) {
        const created = await base44.entities.Evento.create(evData);
        createdEvents.push(created);
      }
      setEntityEvents(prev => [...createdEvents, ...prev]);
    }
    
    setShowForm(false);
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setSelectedImage(null);
    setRecurrence("none");
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este evento permanentemente?")) return;
    await base44.entities.Evento.delete(id);
    setEntityEvents(prev => prev.filter(e => e.id !== id));
  };

  const openEdit = (ev) => {
    setEditingId(ev.id);
    setFormData({
      title: ev.title || "",
      description: ev.description || "",
      date: ev.date || "",
      time: ev.time || "",
      location: ev.location || "",
      category: ev.category || "General",
      image_url: ev.image_url || ev.image || "",
      featured: ev.featured || false
    });
    setRecurrence("none");
    setSelectedImage(null);
    setShowForm(true);
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);
  const monthLabel = `${ES_MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  const getEventsForDay = (day) => allEvents.filter(ev => {
    try {
      const eventDate = ev.date.split('T')[0];
      const dayString = format(day, "yyyy-MM-dd");
      return eventDate === dayString;
    } catch { return false; }
  });

  const dayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Calendario" />
        <EditableHeader 
          pageId="calendario-eventos"
          icon={Calendar}
          defaultTag="PRÓXIMOS EVENTOS"
          defaultTitle="Calendario de Eventos"
          defaultSubtitle="Únete a lo que el Padre está haciendo en nuestra comunidad. Registrate y sincroniza tus fechas."
          defaultImage="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80"
        />
      </div>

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
            {isAdmin && (
              <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
                <Plus size={14} /> Agregar Evento
              </button>
            )}
          </div>
          {view === "tiles" && (
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`font-sans text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200 ${cat === activeCategory ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-transparent text-white/55 border-white/20 hover:border-white/40"}`}>
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {view === "tiles" && (
        <div ref={ref} className="py-16 px-6 lg:px-20">
          <div className="max-w-[1200px] mx-auto">
            {!showAllEvents ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {limitedEvents.map((ev, i) => (
                    <div key={ev.id} onClick={() => setSelectedEvent(ev)} className={`cursor-pointer bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300`}>
                      <div className="relative h-[160px] overflow-hidden">
                        <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt={ev.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.6)] to-transparent" />
                        <span className="absolute top-3 left-3 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full">{ev.category}</span>
                        
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={(e) => {
                              e.stopPropagation();
                              const url = `${window.location.origin}/calendario?evento=${ev.id}`;
                              setQrData({ url, title: ev.title });
                          }} className="p-1.5 bg-black/50 hover:bg-ndfm-gold text-white hover:text-ndfm-dark rounded-full backdrop-blur-sm transition-colors">
                            <QrCode size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="p-4 flex gap-3 items-start">
                        <div className="flex-shrink-0 text-center w-12">
                          <span className="block font-sans font-black text-ndfm-gold text-[22px] leading-none">
                            {ev.date ? parseISO(ev.date).getDate() : "—"}
                          </span>
                          <span className="font-sans text-[9px] font-bold tracking-wider text-white/40 uppercase">
                            {ev.date ? ES_MONTHS_SHORT[parseISO(ev.date).getMonth()] : ""}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-serif font-bold text-white text-[14px] mb-1 line-clamp-2">{ev.title}</h4>
                          <p className="font-sans text-[11px] text-white/50 mb-2">{ev.time}</p>
                          <div className="flex items-center justify-between mt-2">
                            <a href={`/registro-eventos?evento=${encodeURIComponent(ev.title)}`} onClick={(e) => e.stopPropagation()} className="font-sans text-[11px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">Registrarme →</a>
                            {isAdmin && !ev.id.startsWith("s") && (
                              <div className="flex items-center gap-2">
                                <button onClick={() => openEdit(ev)} className="text-white/40 hover:text-ndfm-gold transition-colors font-sans text-[10px]">Editar</button>
                                <button onClick={() => handleDelete(ev.id)} className="text-white/40 hover:text-red-400 transition-colors font-sans text-[10px]">Eliminar</button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {sortedEvents.length > 8 && (
                  <div className="mt-12 text-center">
                    <button onClick={() => setShowAllEvents(true)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all inline-flex items-center justify-center gap-2">
                      Cargar más eventos →
                    </button>
                  </div>
                )}
              </>
            ) : (
              Object.keys(groupedEvents).length === 0 ? (
                <div className="text-center py-20">
                  <Calendar size={48} className="text-white/20 mx-auto mb-4" />
                  <p className="font-serif text-white/40 text-[18px]">No hay eventos en esta categoría.</p>
                </div>
              ) : (
                Object.entries(groupedEvents).map(([monthName, monthEvents]) => (
                  <div key={monthName} className="mb-14">
                    <h3 className="font-serif font-bold text-white text-[24px] mb-6 border-b border-white/10 pb-3">{monthName}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {monthEvents.map((ev, i) => (
                        <div key={ev.id} onClick={() => setSelectedEvent(ev)} className={`cursor-pointer bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl overflow-hidden group hover:border-[rgba(209,171,92,0.45)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-all duration-300`}>
                          <div className="relative h-[160px] overflow-hidden">
                            <img src={ev.image_url || ev.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80"} alt={ev.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(23,20,17,0.6)] to-transparent" />
                            <span className="absolute top-3 left-3 bg-ndfm-gold text-ndfm-dark font-sans text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full">{ev.category}</span>
                            
                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={(e) => {
                                  e.stopPropagation();
                                  const url = `${window.location.origin}/calendario?evento=${ev.id}`;
                                  setQrData({ url, title: ev.title });
                              }} className="p-1.5 bg-black/50 hover:bg-ndfm-gold text-white hover:text-ndfm-dark rounded-full backdrop-blur-sm transition-colors">
                                <QrCode size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="p-4 flex gap-3 items-start">
                            <div className="flex-shrink-0 text-center w-12">
                              <span className="block font-sans font-black text-ndfm-gold text-[22px] leading-none">
                                {ev.date ? parseISO(ev.date).getDate() : "—"}
                              </span>
                              <span className="font-sans text-[9px] font-bold tracking-wider text-white/40 uppercase">
                                {ev.date ? ES_MONTHS_SHORT[parseISO(ev.date).getMonth()] : ""}
                              </span>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-serif font-bold text-white text-[14px] mb-1 line-clamp-2">{ev.title}</h4>
                              <p className="font-sans text-[11px] text-white/50 mb-2">{ev.time}</p>
                              <div className="flex items-center justify-between mt-2">
                                <a href={`/registro-eventos?evento=${encodeURIComponent(ev.title)}`} onClick={(e) => e.stopPropagation()} className="font-sans text-[11px] font-semibold text-ndfm-gold hover:text-ndfm-gold-light transition-colors">Registrarme →</a>
                                {isAdmin && !ev.id.startsWith("s") && (
                                  <div className="flex items-center gap-2">
                                    <button onClick={() => openEdit(ev)} className="text-white/40 hover:text-ndfm-gold transition-colors font-sans text-[10px]">Editar</button>
                                    <button onClick={() => handleDelete(ev.id)} className="text-white/40 hover:text-red-400 transition-colors font-sans text-[10px]">Eliminar</button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        </div>
      )}

      {view === "calendar" && (
        <div className="py-12 px-6 lg:px-20">
          <div className="max-w-[1000px] mx-auto">
            <div className="flex items-center justify-between mb-8">
              <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 rounded-full border border-white/15 hover:border-ndfm-gold text-white/60 hover:text-ndfm-gold transition-all">
                <ChevronLeft size={18} />
              </button>
              <h2 className="font-serif font-bold text-white text-[22px] capitalize">{monthLabel}</h2>
              <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 rounded-full border border-white/15 hover:border-ndfm-gold text-white/60 hover:text-ndfm-gold transition-all">
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="grid grid-cols-7 mb-2">
              {ES_DAYS.map(d => (
                <div key={d} className="text-center font-sans text-[11px] font-bold text-white/35 uppercase tracking-wider py-2">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5 sm:gap-1 md:gap-2">
              {Array.from({ length: startPad }).map((_, i) => (
                <div key={`pad-${i}`} className="w-full min-h-[50px] sm:min-h-[80px] sm:aspect-square bg-transparent rounded-xl" />
              ))}
              {days.map(day => {
                const dayEvts = getEventsForDay(day);
                const isSelected = selectedDay && isSameDay(day, selectedDay);
                const todayClass = isToday(day);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDay(isSelected ? null : day)}
                    className={`w-full min-h-[60px] sm:min-h-[80px] sm:aspect-square lg:min-h-[120px] rounded-md sm:rounded-xl flex flex-col items-start justify-start p-1 md:p-2 transition-all duration-300 border text-left relative overflow-hidden group ${
                      isSelected ? "bg-[rgba(209,171,92,0.15)] border-ndfm-gold shadow-[0_0_20px_rgba(209,171,92,0.1)] scale-[1.02] z-10" :
                      todayClass ? "bg-[rgba(209,171,92,0.08)] border-[rgba(209,171,92,0.4)]" :
                      "bg-ndfm-surface/50 border-white/5 hover:border-[rgba(209,171,92,0.3)] hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-0.5 md:mb-1">
                      <span className={`font-sans text-[12px] md:text-[14px] font-bold ${todayClass ? "text-ndfm-gold" : "text-white/70"} ${isSelected ? "text-ndfm-gold" : ""}`}>
                        {format(day, "d")}
                      </span>
                      {dayEvts.length > 0 && (
                        <span className="font-sans text-[9px] text-white/40 md:hidden">{dayEvts.length}</span>
                      )}
                    </div>
                    
                    <div className="w-full flex-1 flex flex-col gap-0.5 md:gap-1 overflow-hidden pr-1">
                      {dayEvts.slice(0, 2).map((ev, idx) => (
                        <div key={idx} className="w-full bg-[rgba(209,171,92,0.1)] border border-[rgba(209,171,92,0.2)] rounded sm:px-1 sm:py-0.5 truncate text-[8px] md:text-[10px] text-white font-sans flex items-center gap-1 group-hover:bg-[rgba(209,171,92,0.2)] transition-colors">
                          <div className="w-1.5 h-1.5 sm:w-1 sm:h-1 md:w-1.5 md:h-1.5 rounded-full bg-ndfm-gold flex-shrink-0 mx-auto sm:mx-0" />
                          <span className="truncate hidden sm:block">{ev.title}</span>
                        </div>
                      ))}
                      {dayEvts.length > 2 && (
                        <div className="text-[7px] sm:text-[8px] md:text-[9px] text-ndfm-gold font-sans font-bold text-center sm:text-left mt-0.5">
                          +{dayEvts.length - 2} <span className="hidden sm:inline">más</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedDay && (
              <div className="mt-8 bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-white text-[18px]">
                    {`${ES_WEEKDAYS_LONG[selectedDay.getDay()]}, ${selectedDay.getDate()} de ${ES_MONTHS[selectedDay.getMonth()]}`}
                  </h3>
                  {isAdmin && (
                    <button onClick={() => { setFormData({ ...EMPTY_FORM, date: format(selectedDay, "yyyy-MM-dd") }); setShowForm(true); }} className="flex items-center gap-1.5 font-sans text-[12px] font-semibold text-ndfm-gold border border-[rgba(209,171,92,0.4)] px-4 py-2 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                      <Plus size={13} /> Agregar
                    </button>
                  )}
                </div>
                {dayEvents.length === 0 ? (
                  <p className="font-serif text-white/40 text-[14px]">No hay eventos en este día.</p>
                ) : (
                  <div className="space-y-3">
                    {dayEvents.map(ev => (
                      <div key={ev.id} onClick={() => setSelectedEvent(ev)} className="flex gap-4 items-start p-4 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors">
                        <span className="font-sans text-[10px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-2 py-1 rounded-full whitespace-nowrap">{ev.category}</span>
                        <div className="flex-1">
                          <p className="font-serif font-bold text-white text-[15px]">{ev.title}</p>
                          {ev.time && <p className="font-sans text-[12px] text-white/50">{ev.time}{ev.location ? ` · ${ev.location}` : ""}</p>}
                        </div>
                        {isAdmin && !ev.id.startsWith("s") && (
                          <div className="flex flex-col items-end gap-1">
                            <button onClick={(e) => { e.stopPropagation(); openEdit(ev); }} className="text-white/30 hover:text-ndfm-gold transition-colors text-[10px] font-sans">Editar</button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(ev.id); }} className="text-white/30 hover:text-red-400 transition-colors text-[10px] font-sans">Eliminar</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[560px] w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Nuevo Evento</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título del evento *" className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
                <input value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} placeholder="Hora (ej: 7:00 PM)" className="px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              </div>
              <input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} placeholder="Lugar" className="w-full px-4 py-3 font-sans text-[13px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c} value={c} className="bg-ndfm-dark">{c}</option>)}
              </select>
              <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Descripción" rows={3} className="w-full px-4 py-3 font-serif text-[14px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all resize-none" />
              <input value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} placeholder="URL de imagen (opcional)" className="w-full px-4 py-3 font-sans text-[12px] text-white bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all" />
              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-white/50">Recurrencia (opcional)</label>
                <select value={recurrence} onChange={e => setRecurrence(e.target.value)} disabled={!!editingId} className="w-full px-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold transition-all">
                  <option value="none">Sin repetición</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensual</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block font-sans text-[12px] text-white/50">Subir Imagen (reemplaza URL si se selecciona)</label>
                <input type="file" accept="image/*" onChange={e => setSelectedImage(e.target.files[0])} className="w-full text-[13px] text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-sans file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold hover:file:bg-ndfm-gold/30 cursor-pointer" />
              </div>
              <AiImageGenerator onImageGenerated={(url) => setFormData({...formData, image_url: url})} contextHint="church event promotional image" />

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 py-3 rounded-full border border-white/15 font-sans font-bold text-[13px] text-white/55 hover:border-white/30 transition-all">Cancelar</button>
                <button onClick={handleSave} disabled={saving || !formData.title || !formData.date} className="flex-1 py-3 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-40">
                  {saving ? "Guardando..." : editingId ? "Actualizar Evento" : "Guardar Evento"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 z-[150] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setSelectedEvent(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl max-w-[600px] w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            {selectedEvent.image_url || selectedEvent.image ? (
              <div className="h-48 w-full relative shrink-0">
                <img src={selectedEvent.image_url || selectedEvent.image} alt={selectedEvent.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface to-transparent" />
                <button onClick={() => setSelectedEvent(null)} className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div className="flex justify-end p-4 shrink-0 border-b border-white/10">
                <button onClick={() => setSelectedEvent(null)} className="p-2 rounded-full hover:bg-white/10 text-white/40 transition-colors"><X size={18} /></button>
              </div>
            )}
            
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
              <div>
                <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider mb-2 block">{selectedEvent.category}</span>
                <h3 className="font-serif font-bold text-white text-[24px] mb-2">{selectedEvent.title}</h3>
                <p className="font-sans text-[13px] text-white/70 flex flex-wrap gap-x-4 gap-y-2">
                  <span className="flex items-center gap-1.5"><Calendar size={14} className="text-ndfm-gold" /> {selectedEvent.date} {selectedEvent.time}</span>
                  {selectedEvent.location && <span className="flex items-center gap-1.5">📍 {selectedEvent.location}</span>}
                </p>
              </div>
              
              {selectedEvent.description && (
                <div>
                  <h4 className="font-sans font-bold text-[12px] text-white/40 uppercase tracking-wider mb-2">Acerca del evento</h4>
                  <p className="font-serif text-[15px] text-white/80 leading-relaxed">{selectedEvent.description}</p>
                </div>
              )}
              
              {selectedEvent.location && (
                <div>
                  <h4 className="font-sans font-bold text-[12px] text-white/40 uppercase tracking-wider mb-2">Ubicación</h4>
                  <div className="w-full h-[200px] rounded-xl overflow-hidden border border-white/10">
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 0 }}
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedEvent.location)}&output=embed`}
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/10">
                <a href={`/registro-eventos?evento=${encodeURIComponent(selectedEvent.title)}`} className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light transition-all">
                  Confirmar Asistencia (RSVP)
                </a>
                <a href={googleCalendarUrl(selectedEvent)} target="_blank" rel="noopener noreferrer" className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full border border-[rgba(209,171,92,0.4)] text-ndfm-gold font-sans font-bold text-[13px] hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                  <Calendar size={14} /> Google Calendar
                </a>
                <a href={outlookCalendarUrl(selectedEvent)} target="_blank" rel="noopener noreferrer" className="flex-1 flex justify-center items-center gap-2 py-3 rounded-full border border-[rgba(209,171,92,0.4)] text-ndfm-gold font-sans font-bold text-[13px] hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                  <Calendar size={14} /> Outlook Calendar
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {qrData && (
        <div className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setQrData(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[320px] w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[18px] mb-2">{qrData.title}</h3>
            <p className="font-sans text-[12px] text-white/50 mb-6">Escanea o comparte este código</p>
            <div className="bg-white p-4 rounded-2xl inline-block mx-auto mb-6 shadow-lg">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData.url)}`} alt="QR" className="w-[180px] h-[180px] object-contain" />
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={() => { navigator.clipboard.writeText(qrData.url); alert("Enlace copiado al portapapeles"); }} className="w-full bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 hover:bg-ndfm-gold hover:text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-full transition-all">
                Copiar Enlace
              </button>
              <button onClick={() => setQrData(null)} className="w-full text-white/40 hover:text-white font-sans text-[12px] py-2 transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}