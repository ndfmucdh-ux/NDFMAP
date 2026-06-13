import { useState, useEffect } from "react";
import Footer from "../components/Footer";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Calendar, Plus, ChevronRight, Clock, User, BookOpen, Music, Tv, Lightbulb, ClipboardList, X, Save, ChevronLeft, FileText, Library } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import ServiceFormModal from "../components/service/ServiceFormModal";
import ServiceDetailPanel from "../components/service/ServiceDetailPanel";
import CCLIReport from "../components/service/CCLIReport";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import { toast } from "sonner";

export default function ServicePlanner() {
  const { user } = useAuth();
  const EDITOR_ROLES = ["admin", "pastor", "lider", "worship_leader", "av_team", "production", "floor_manager"];
  const isAdmin = EDITOR_ROLES.includes(user?.role);
  const [services, setServices] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editService, setEditService] = useState(null);
  const [detailService, setDetailService] = useState(null);
  const [view, setView] = useState("calendar");
  const [showCCLI, setShowCCLI] = useState(false);

  useEffect(() => { loadServices(); }, []);
  const loadServices = () => base44.entities.ServicioSemanal.list("-date", 200).then(setServices).catch(() => {});

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = monthStart.getDay();

  const getServicesForDate = (date) => {
    const ds = format(date, "yyyy-MM-dd");
    return services.filter(s => s.date === ds);
  };

  const STATUS_COLORS = { borrador: "bg-white/20", planificado: "bg-blue-500", confirmado: "bg-green-500", completado: "bg-white/30", cancelado: "bg-red-500" };

  const handleSave = async (data) => {
    try {
      if (editService) await base44.entities.ServicioSemanal.update(editService.id, data);
      else await base44.entities.ServicioSemanal.create(data);
      loadServices();
      setShowForm(false);
      setEditService(null);
      toast.success("Servicio guardado.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar el servicio. Intenta de nuevo.");
    }
  };

  const upcoming = services.filter(s => s.date >= format(new Date(), "yyyy-MM-dd")).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <PageHero
        pageId="service-planner" icon={Calendar} tag="PLANIFICACIÓN" title="Celebración Semanal"
        subtitle="Organiza cada servicio con excelencia — desde la alabanza hasta la predicación."
        image="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&q=80"
        mobileTitle="Celebración"
      >
        {isAdmin && (
          <div className="relative z-10 mt-6 flex items-center justify-center">
            <button onClick={() => { setEditService(null); setShowForm(true); }}
              className="flex items-center gap-2 bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[12px] px-6 py-3 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all">
              <Plus size={14} /> Nuevo Servicio
            </button>
          </div>
        )}
      </PageHero>
      <div className="pb-32 px-4 lg:px-20 max-w-[1400px] mx-auto pt-8">

        <MinistryDailyQuest
          ministryId="service-planner"
          questTitle="Planifica el Servicio"
          questDescription="Revisa o actualiza los detalles del próximo servicio dominical"
          xpReward={20}
        />

        {/* View Toggle + CCLI */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {["calendar", "list"].map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold transition-all border ${view === v ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/50 border-white/10"}`}>
              {v === "calendar" ? "Calendario" : "Lista"}
            </button>
          ))}
          {isAdmin && (
            <button onClick={() => setShowCCLI(true)}
              className="px-4 py-2 rounded-full font-sans text-[11px] font-bold transition-all border bg-white/5 text-white/50 border-white/10 hover:border-ndfm-gold/30 flex items-center gap-1.5 ml-auto">
              <FileText size={12} /> Reporte CCLI
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            {view === "calendar" ? (
              <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-5">
                <div className="flex items-center justify-between mb-5">
                  <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="text-white/40 hover:text-white p-1"><ChevronLeft size={20} /></button>
                  <h3 className="font-serif font-bold text-white text-[18px] capitalize">{format(currentMonth, "MMMM yyyy", { locale: es })}</h3>
                  <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="text-white/40 hover:text-white p-1"><ChevronRight size={20} /></button>
                </div>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map(d => (
                    <div key={d} className="text-center font-sans text-[9px] font-bold text-white/30 uppercase">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: startDay }).map((_, i) => <div key={`e${i}`} />)}
                  {days.map(day => {
                    const dayServices = getServicesForDate(day);
                    const isToday = isSameDay(day, new Date());
                    const isSelected = selectedDate && isSameDay(day, selectedDate);
                    return (
                      <button key={day.toISOString()} onClick={() => setSelectedDate(day)}
                        className={`relative h-12 lg:h-16 rounded-xl text-center transition-all ${isSelected ? "bg-ndfm-gold/20 border border-ndfm-gold/40" : isToday ? "bg-white/8 border border-white/15" : "hover:bg-white/5 border border-transparent"}`}>
                        <span className={`font-sans text-[12px] ${isToday ? "font-bold text-ndfm-gold" : "text-white/60"}`}>{format(day, "d")}</span>
                        {dayServices.length > 0 && (
                          <div className="flex justify-center gap-0.5 mt-0.5">
                            {dayServices.slice(0, 3).map((s, i) => (
                              <div key={i} className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[s.status] || "bg-ndfm-gold"}`} />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Date Services */}
                {selectedDate && (
                  <div className="mt-5 pt-5 border-t border-white/8">
                    <h4 className="font-sans font-bold text-white text-[13px] mb-3">{format(selectedDate, "EEEE, d MMMM", { locale: es })}</h4>
                    {getServicesForDate(selectedDate).length === 0 ? (
                      <p className="text-white/30 font-sans text-[12px]">Sin servicios programados</p>
                    ) : getServicesForDate(selectedDate).map(s => (
                      <button key={s.id} onClick={() => setDetailService(s)}
                        className="w-full text-left bg-white/3 border border-white/8 rounded-xl p-3 mb-2 hover:border-ndfm-gold/30 transition-all">
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[s.status]}`} />
                          <span className="font-sans text-[10px] text-white/40 uppercase">{s.type?.replace(/_/g, " ")}</span>
                        </div>
                        <h5 className="font-serif font-bold text-white text-[14px]">{s.title}</h5>
                        {s.preacher_name && <p className="font-sans text-[11px] text-white/40 flex items-center gap-1 mt-1"><User size={10} /> {s.preacher_name}</p>}
                        {s.sermon_title && <p className="font-sans text-[11px] text-ndfm-gold/70 flex items-center gap-1"><BookOpen size={10} /> {s.sermon_title}</p>}
                      </button>
                    ))}
                    {isAdmin && (
                      <button onClick={() => { setEditService(null); setShowForm(true); }}
                        className="w-full mt-2 py-2 border border-dashed border-white/15 rounded-xl text-white/30 font-sans text-[11px] hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all flex items-center justify-center gap-1">
                        <Plus size={12} /> Agregar servicio
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {services.sort((a, b) => b.date.localeCompare(a.date)).map(s => (
                  <button key={s.id} onClick={() => setDetailService(s)}
                    className="w-full text-left bg-ndfm-surface border border-white/8 rounded-2xl p-4 hover:border-ndfm-gold/30 transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[s.status]}`} />
                          <span className="font-sans text-[10px] text-white/30">{s.date} · {s.time}</span>
                        </div>
                        <h4 className="font-serif font-bold text-white text-[15px]">{s.title}</h4>
                        {s.preacher_name && <p className="font-sans text-[11px] text-white/40">{s.preacher_name} — {s.sermon_title}</p>}
                      </div>
                      <ChevronRight size={16} className="text-white/20" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar: Upcoming */}
          <div>
            <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-3">Próximos Servicios</h3>
            <div className="space-y-2">
              {upcoming.map(s => (
                <button key={s.id} onClick={() => setDetailService(s)}
                  className="w-full text-left bg-ndfm-surface border border-white/8 rounded-xl p-3 hover:border-ndfm-gold/30 transition-all">
                  <p className="font-sans text-[9px] text-white/30 mb-0.5">{s.date} · {s.time}</p>
                  <h5 className="font-sans font-bold text-white text-[12px]">{s.title}</h5>
                  {s.main_scripture && <p className="font-sans text-[10px] text-ndfm-gold/60 mt-0.5">📖 {s.main_scripture}</p>}
                </button>
              ))}
              {upcoming.length === 0 && <p className="text-white/20 font-sans text-[11px]">Sin servicios próximos</p>}
            </div>
          </div>
        </div>
      </div>

      {showForm && <ServiceFormModal service={editService} selectedDate={selectedDate} onSave={handleSave} onClose={() => { setShowForm(false); setEditService(null); }} />}
      {detailService && <ServiceDetailPanel service={detailService} isAdmin={isAdmin} onEdit={(s) => { setEditService(s); setDetailService(null); setShowForm(true); }} onClose={() => setDetailService(null)} onRefresh={loadServices} />}
      {showCCLI && <CCLIReport onClose={() => setShowCCLI(false)} />}
      <Footer />
    </div>
  );
}