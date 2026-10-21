import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, MapPin, Clock, Search, Plus, Sparkles, Users, ChevronRight, Star, Heart, Filter, Globe, Ticket, CheckCircle2, ArrowRight, TrendingUp, QrCode } from "lucide-react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import EventCreatorWizard from "../components/events/EventCreatorWizard";
import EventSpotlight from "../components/events/EventSpotlight";
import EventCard from "../components/events/GraceEventCard";
import EventDetailModal from "../components/events/EventDetailModal";
import EventStatsBar from "../components/events/EventStatsBar";
import { isAdminRole } from "@/lib/roles";
import { parseISO, compareAsc, isAfter, format } from "date-fns";
import { toast } from "sonner";

const CATEGORIES = ["Todos", "Adoración", "Jóvenes", "Familia", "Celebración", "Discipulado", "Matrimonios", "Conferencia", "Retiro", "Outreach", "General"];

export default function GatherInGrace() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [showCreator, setShowCreator] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [registering, setRegistering] = useState(null);
  const shopRef = useRef(null);

  useEffect(() => {
    loadEvents();
    if (user) loadRegistrations();
  }, [user]);

  const loadEvents = async () => {
    const all = await base44.entities.Evento.list("-date", 500);
    setEvents(all);
    setLoading(false);
  };

  const loadRegistrations = async () => {
    if (!user) return;
    const regs = await base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 200);
    const names = regs.map(r => r.evento);
    // We'll match by event title since that's what gets stored
    setRegisteredIds(names);
  };

  const isRegistered = (ev) => registeredIds.includes(ev.title);

  const handleRegister = async (ev) => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    if (isRegistered(ev)) return;
    setRegistering(ev.id);
    await base44.entities.RegistroEvento.create({
      nombre: user.full_name || user.email,
      email: user.email,
      evento: ev.title,
      personas: 1,
      notas: `Fecha: ${ev.date} | Hora: ${ev.time || ''} | Lugar: ${ev.location || ''}`
    });
    setRegisteredIds(prev => [...prev, ev.title]);
    setRegistering(null);
    toast.success(`¡Registrado en "${ev.title}"!`);
  };

  const handleEventCreated = (newEvent) => {
    setEvents(prev => [newEvent, ...prev]);
    setShowCreator(false);
    toast.success("¡Evento creado exitosamente!");
  };

  const now = new Date();
  const q = search.toLowerCase();
  const filtered = events
    .filter(e => {
      const catMatch = category === "Todos" || e.category === category;
      const searchMatch = !q || (e.title || "").toLowerCase().includes(q) || (e.description || "").toLowerCase().includes(q) || (e.location || "").toLowerCase().includes(q);
      return catMatch && searchMatch;
    })
    .sort((a, b) => { try { return compareAsc(parseISO(a.date), parseISO(b.date)); } catch { return 0; } });

  const upcoming = filtered.filter(e => { try { return isAfter(parseISO(e.date), new Date(now.getTime() - 86400000)); } catch { return true; } });
  const featured = events.filter(e => e.featured).slice(0, 4);
  const totalRegistrations = events.reduce((sum, e) => sum + (e.capacity || 0), 0);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* ═══ IMMERSIVE HERO ═══ */}
      <section className="relative min-h-[85dvh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1800&q=60" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/60 via-ndfm-dark/80 to-ndfm-dark" />
          <div className="absolute inset-0 bg-gradient-to-r from-ndfm-dark/50 to-transparent" />
        </div>
        {/* Animated light rays */}
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 120, ease: "linear" }} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-[0.04]">
          {[0, 60, 120, 180, 240, 300].map(deg => (
            <div key={deg} className="absolute top-1/2 left-1/2 w-px h-[300px] bg-gradient-to-b from-ndfm-gold to-transparent origin-top" style={{ transform: `rotate(${deg}deg)` }} />
          ))}
        </motion.div>

        <div className="relative z-10 text-center px-6 max-w-[900px]">
          <div className="hidden lg:block mb-6"><BackButton fallback="/calendario" /></div>
          <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="inline-flex items-center gap-2 font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/70 uppercase mb-4">
            <Sparkles size={10} /> GATHER IN GRACE <Sparkles size={10} />
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="font-serif font-black text-white leading-[0.95] mb-6" style={{ fontSize: "clamp(36px, 8vw, 72px)" }}>
            Sacred<br /><span className="bg-gradient-to-r from-ndfm-gold via-amber-300 to-ndfm-gold bg-clip-text text-transparent">Gatherings</span>
          </motion.h1>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.6, duration: 0.5 }} className="w-24 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/60 to-transparent mx-auto mb-6" />
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="font-serif text-white/50 text-[16px] md:text-[19px] leading-relaxed max-w-[600px] mx-auto mb-10">
            Donde cada encuentro es un acto de adoración. Crea, descubre y vive experiencias que transforman.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => shopRef.current?.scrollIntoView({ behavior: "smooth" })} className="bg-gradient-to-r from-ndfm-gold to-amber-500 hover:from-ndfm-gold-light hover:to-amber-400 text-ndfm-dark font-sans font-black text-[13px] tracking-[2px] uppercase px-10 py-4 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-105 active:scale-95 transition-all">
              Explorar Eventos
            </button>
            {isAdmin && (
              <button onClick={() => setShowCreator(true)} className="flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/20 text-white font-sans font-bold text-[13px] px-8 py-4 rounded-full transition-all hover:scale-105 active:scale-95">
                <Plus size={16} /> Crear Evento
              </button>
            )}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="w-5 h-8 border border-white/15 rounded-full flex justify-center pt-1.5">
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="w-1 h-1.5 bg-ndfm-gold/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ═══ STATS BAR ═══ */}
      <EventStatsBar totalEvents={events.length} upcomingCount={upcoming.length} totalCapacity={totalRegistrations} />

      {/* ═══ SPOTLIGHT CAROUSEL ═══ */}
      {featured.length > 0 && (
        <EventSpotlight events={featured} onSelect={setSelectedEvent} onRegister={handleRegister} isRegistered={isRegistered} registering={registering} />
      )}

      {/* ═══ ALL EVENTS ═══ */}
      <section ref={shopRef} className="py-20 px-4 md:px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-10">
            <span className="font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/60 uppercase mb-3 block">PRÓXIMOS ENCUENTROS</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px]">Todos los Eventos</h2>
            <div className="w-12 h-[2px] bg-ndfm-gold/40 mx-auto mt-4" />
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row items-center gap-3 mb-6">
            <div className="relative flex-1 w-full">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar eventos..." className="w-full pl-10 pr-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/8 rounded-xl focus:border-ndfm-gold/40 outline-none transition-colors" />
            </div>
            {isAdmin && (
              <button onClick={() => setShowCreator(true)} className="flex items-center gap-2 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-xl shadow-gold transition-all hover:scale-105 active:scale-95 shrink-0">
                <Plus size={16} /> Crear Evento
              </button>
            )}
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)} className={`shrink-0 px-5 py-2.5 rounded-full font-sans text-[11px] font-bold border transition-all ${category === c ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold" : "bg-white/[0.03] border-white/8 text-white/40 hover:text-white/60 hover:border-white/15"}`}>
                {c}
              </button>
            ))}
          </div>

          {/* Events grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/3] bg-ndfm-surface rounded-2xl mb-4" />
                  <div className="h-4 bg-ndfm-surface rounded w-2/3 mb-2" />
                  <div className="h-3 bg-ndfm-surface rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="text-center py-20">
              <Calendar size={48} className="text-white/15 mx-auto mb-4" />
              <p className="font-serif text-white/30 text-[18px] mb-2">No hay eventos próximos</p>
              <p className="font-sans text-white/20 text-[13px]">Intenta con otra categoría o busca algo diferente</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcoming.map((ev, i) => (
                <EventCard key={ev.id} event={ev} index={i} onSelect={setSelectedEvent} onRegister={handleRegister} isRegistered={isRegistered(ev)} registering={registering === ev.id} isAdmin={isAdmin} onDelete={async (id) => { if (confirm("¿Eliminar evento?")) { await base44.entities.Evento.delete(id); setEvents(prev => prev.filter(e => e.id !== id)); } }} onEdit={(ev) => { setSelectedEvent(ev); }} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ CTA SECTION ═══ */}
      <section className="py-20 px-4 bg-gradient-to-b from-ndfm-dark to-ndfm-deeper">
        <div className="max-w-[700px] mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Sparkles size={24} className="text-ndfm-gold/40 mx-auto mb-4" />
            <h2 className="font-serif font-black text-white text-[28px] md:text-[36px] mb-4">Cada Reunión es un<br /><span className="text-ndfm-gold">Acto de Adoración</span></h2>
            <p className="font-serif text-white/40 text-[15px] leading-relaxed mb-8">Desde conferencias hasta noches de adoración, cada evento es diseñado para conectar corazones con el Padre.</p>
            <button onClick={() => window.open("https://www.youtube.com/@NaciondeFeMichigan", "_blank")} className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-sans font-bold text-[13px] px-8 py-3.5 rounded-full transition-all hover:scale-105">
              Ver en Vivo <ArrowRight size={14} className="inline ml-2" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ═══ EVENT CREATOR WIZARD ═══ */}
      <AnimatePresence>
        {showCreator && <EventCreatorWizard onClose={() => setShowCreator(false)} onCreated={handleEventCreated} />}
      </AnimatePresence>

      {/* ═══ EVENT DETAIL MODAL ═══ */}
      <AnimatePresence>
        {selectedEvent && <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onRegister={handleRegister} isRegistered={isRegistered(selectedEvent)} registering={registering === selectedEvent?.id} />}
      </AnimatePresence>

      <Footer />
    </div>
  );
}