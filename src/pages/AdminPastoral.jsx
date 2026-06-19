import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Shield, Search, User, Mail, MessageCircle, AlertCircle, Heart, Calendar, Clock, Activity, Video } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";

export default function AdminPastoral({ embedded }) {
  const { user } = useAuth();
  const [miembros, setMiembros] = useState([]);
  const [peticiones, setPeticiones] = useState([]);
  const [calendly, setCalendly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("dashboard");

  useEffect(() => {
    if (isAdminRole(user)) {
      Promise.all([
        base44.entities.User.list("-created_date", 1000),
        base44.entities.PeticionOracion.list('-created_date', 30),
        base44.functions.invoke("getCalendlyMeetings", {}).catch(() => ({ data: null }))
      ]).then(([users, petitions, calRes]) => {
        setMiembros(users);
        setPeticiones(petitions);
        setCalendly(calRes?.data);
        setLoading(false);
      }).catch(() => {
        toast.error("No se pudo cargar el seguimiento pastoral.");
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || !isAdminRole(user)) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Página exclusiva para el equipo pastoral y administradores.</p>
            <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  const filteredMiembros = miembros.filter(m => m.full_name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase()));

  const mainContent = (
    <>
        {loading ? (
          <div className="flex justify-center items-center h-40"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div></div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-8 border-b border-white/10 pb-4">
              <button onClick={() => setTab("dashboard")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "dashboard" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Dashboard</button>
              <button onClick={() => setTab("miembros")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "miembros" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Miembros</button>
              <button onClick={() => setTab("peticiones")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "peticiones" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Peticiones</button>
              <button onClick={() => setTab("reuniones")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "reuniones" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Discipulado</button>
            </div>
          </>
        )}
    </>
  );

  if (embedded) {
    return <div>{mainContent}</div>;
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Pastoral" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="admin-pastoral"
          icon={Shield}
          defaultTag="EQUIPO PASTORAL"
          defaultTitle="Seguimiento Pastoral"
          defaultSubtitle="Directorio completo de miembros y peticiones recientes para acompañamiento espiritual."
          defaultImage="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1600&q=80"
        />
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-8 border-b border-white/10 pb-4">
              <button onClick={() => setTab("dashboard")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "dashboard" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Dashboard</button>
              <button onClick={() => setTab("miembros")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "miembros" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Miembros</button>
              <button onClick={() => setTab("peticiones")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "peticiones" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Últimas Peticiones</button>
              <button onClick={() => setTab("reuniones")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "reuniones" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Discipulado (Calendly)</button>
              <button onClick={() => setTab("horarios")} className={`font-sans text-[13px] font-bold px-5 py-2 rounded-full transition-all ${tab === "horarios" ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 hover:bg-white/5"}`}>Horarios Disponibles</button>
            </div>

            {tab === "dashboard" && (
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-ndfm-gold/10 rounded-xl"><User size={24} className="text-ndfm-gold"/></div>
                    <span className="font-sans text-[12px] font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded">Activo</span>
                  </div>
                  <h3 className="font-sans text-[13px] text-white/50 mb-1 uppercase tracking-wider font-bold">Total Miembros</h3>
                  <p className="font-serif font-black text-white text-[32px]">{miembros.length}</p>
                </div>
                <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-ndfm-gold/10 rounded-xl"><Heart size={24} className="text-ndfm-gold"/></div>
                    <span className="font-sans text-[12px] font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded">Recientes</span>
                  </div>
                  <h3 className="font-sans text-[13px] text-white/50 mb-1 uppercase tracking-wider font-bold">Peticiones de Oración</h3>
                  <p className="font-serif font-black text-white text-[32px]">{peticiones.length}</p>
                </div>
                <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-ndfm-gold/10 rounded-xl"><Video size={24} className="text-ndfm-gold"/></div>
                    <span className="font-sans text-[12px] font-bold text-purple-400 bg-purple-400/10 px-2 py-1 rounded">Esta Semana</span>
                  </div>
                  <h3 className="font-sans text-[13px] text-white/50 mb-1 uppercase tracking-wider font-bold">Reuniones Programadas</h3>
                  <p className="font-serif font-black text-white text-[32px]">{calendly?.scheduledEvents?.length || 0}</p>
                </div>
              </div>
            )}

            {tab === "miembros" && (
              <div>
                <div className="mb-6 relative max-w-[500px]">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar miembro..." className="w-full bg-ndfm-surface border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white font-sans text-[13px] focus:border-ndfm-gold focus:outline-none" />
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMiembros.map(m => (
                    <div key={m.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5 flex items-start gap-4 hover:border-ndfm-gold/30 transition-colors">
                      <div className="w-12 h-12 rounded-full bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0">
                        {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full rounded-full object-cover" /> : <User size={20} className="text-ndfm-gold" />}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h3 className="font-serif font-bold text-white text-[16px] truncate">{m.full_name || 'Sin nombre'}</h3>
                        <p className="font-sans text-[12px] text-white/50 flex items-center gap-1 mt-1 truncate"><Mail size={12}/> {m.email}</p>
                        <div className="flex items-center gap-2 mt-3">
                          <span className="font-sans text-[10px] font-bold uppercase bg-white/5 px-2 py-0.5 rounded text-ndfm-gold">{m.role || 'Miembro'}</span>
                          <span className="font-sans text-[10px] font-bold uppercase bg-white/5 px-2 py-0.5 rounded text-white/60">Pts: {m.points || 0}</span>
                        </div>
                      </div>
                      <a href={`mailto:${m.email}`} className="p-2 bg-ndfm-gold/10 text-ndfm-gold rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors"><MessageCircle size={14}/></a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "peticiones" && (
              <div className="grid md:grid-cols-2 gap-4">
                {peticiones.map(p => (
                  <div key={p.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-sans text-[10px] font-bold text-ndfm-dark bg-ndfm-gold px-3 py-1 rounded-full uppercase">{p.categoria}</span>
                      <span className="font-sans text-[11px] text-white/40">{new Date(p.created_date).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-serif font-bold text-white text-[16px] mb-2">{p.anonimo ? "Anónimo" : p.nombre || "Anónimo"}</h3>
                    <p className="font-serif text-white/70 text-[14px] leading-relaxed mb-4">{p.texto}</p>
                    <div className="flex items-center gap-2 font-sans text-[12px] text-white/40 border-t border-white/10 pt-4">
                      <Heart size={14} className="text-ndfm-gold"/> Orando: {p.praying_count || 0}
                    </div>
                  </div>
                ))}
                {peticiones.length === 0 && <p className="text-white/50 font-serif">No hay peticiones recientes.</p>}
              </div>
            )}

            {tab === "reuniones" && (
              <div className="space-y-6">
                <h2 className="font-serif font-bold text-white text-[22px] text-left">Cronograma Semanal de Discipulado</h2>
                {!calendly ? (
                  <p className="text-white/50 font-serif text-left">Cargando datos de Calendly...</p>
                ) : calendly.scheduledEvents?.length === 0 ? (
                  <p className="text-white/50 font-serif text-left">No hay reuniones programadas para los próximos 7 días.</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {calendly.scheduledEvents.map((ev, i) => (
                      <div key={i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5 text-left flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="font-sans text-[10px] font-bold text-ndfm-dark bg-ndfm-gold px-3 py-1 rounded-full uppercase">{ev.name}</span>
                            <span className="font-sans text-[11px] text-green-400 bg-green-400/10 px-2 py-0.5 rounded">{ev.status}</span>
                          </div>
                          <p className="font-sans text-[14px] text-white/80 mb-2 flex items-center gap-2"><Calendar size={14} className="text-ndfm-gold"/> {new Date(ev.start_time).toLocaleDateString()}</p>
                          <p className="font-sans text-[14px] text-white/80 mb-4 flex items-center gap-2"><Clock size={14} className="text-ndfm-gold"/> {new Date(ev.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(ev.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        {ev.location?.join_url && (
                           <a href={ev.location.join_url} target="_blank" rel="noreferrer" className="mt-2 text-center w-full py-2 bg-ndfm-gold/10 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark rounded-xl font-sans text-[12px] font-bold transition-all">Unirse a la Reunión</a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "horarios" && (
              <div className="space-y-6">
                <h2 className="font-serif font-bold text-white text-[22px] text-left">Horarios Disponibles (Próximos 7 días)</h2>
                {!calendly ? (
                  <p className="text-white/50 font-serif text-left">Cargando datos de Calendly...</p>
                ) : calendly.availableSlots?.length === 0 ? (
                  <p className="text-white/50 font-serif text-left">No hay horarios disponibles.</p>
                ) : (
                  <div className="grid lg:grid-cols-2 gap-6">
                    {calendly.availableSlots.map((type, i) => (
                      <div key={i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 text-left">
                        <h3 className="font-serif font-bold text-white text-[18px] mb-1">{type.event_type}</h3>
                        <p className="font-sans text-[12px] text-white/50 mb-4">Duración: {type.duration} min</p>
                        {type.slots?.length > 0 ? (
                           <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                             {type.slots.slice(0, 12).map((slot, j) => (
                               <div key={j} className="bg-white/5 border border-white/10 rounded-lg p-2 text-center text-[12px] font-sans text-white/70">
                                 {new Date(slot.start_time).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}
                               </div>
                             ))}
                             {type.slots.length > 12 && (
                               <div className="bg-white/5 border border-white/10 rounded-lg p-2 text-center text-[12px] font-sans text-ndfm-gold font-bold">
                                 +{type.slots.length - 12} más
                               </div>
                             )}
                           </div>
                        ) : (
                          <p className="font-sans text-[12px] text-white/40">Sin horarios en esta semana.</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}