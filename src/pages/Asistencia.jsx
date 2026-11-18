import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { CalendarCheck, Shield, QrCode, CheckCircle, Clock, MapPin, Trophy, Zap, Search, Star, Brain, Loader2, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import QRScanner from "../components/QRScanner";
import { motion, AnimatePresence } from "framer-motion";
import TeamAttendancePanel from "../components/attendance/TeamAttendancePanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import GlassCard from "../components/shared/GlassCard";
import StatsRow from "../components/shared/StatsRow";
import Nav from "../components/Nav";
import Footer from "../components/Footer";

export default function Asistencia() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [eventos, setEventos] = useState([]);
  const [scanningEvent, setScanningEvent] = useState(null);
  const [asistencia, setAsistencia] = useState([]);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("registrar");
  const [searchQuery, setSearchQuery] = useState("");
  const [justRegistered, setJustRegistered] = useState(null);
  const [generatingQR, setGeneratingQR] = useState(null);
  const [eventQR, setEventQR] = useState(null);
  const isLeader = ['admin', 'pastor', 'lider'].includes(user?.role);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      base44.entities.Evento.list("-date", 30).then(setEventos).catch(() => {});
      base44.entities.Asistencia.filter({ user_email: user.email }, "-date", 100).then(setAsistencia).catch(() => {});
    }
  }, [user]);

  // Get today's date string in user's local timezone
  const getTodayLocal = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  };

  const registrar = async (evento) => {
    const today = getTodayLocal();
    // Real-time daily check: only allow one check-in per event per day
    if (asistencia.find(a => a.event_name === evento.title && a.date === today)) return;
    setSaving(true);
    const title = (evento.title || "").toLowerCase();
    let category = "evento";
    if (title.includes("clase") || title.includes("discipulado") || title.includes("escuela") || title.includes("dimensiones")) category = "clase";
    else if (title.includes("fellowship") || title.includes("gather") || title.includes("meet")) category = "fellowship";
    else if (title.includes("servicio") || title.includes("celebraci")) category = "servicio";
    const nueva = await base44.entities.Asistencia.create({
      user_name: user.full_name,
      user_email: user.email,
      event_name: evento.title,
      date: today,
      status: "presente",
      category,
    });
    setAsistencia([nueva, ...asistencia]);
    try { await base44.auth.updateMe({ points: (user.points || 0) + 20 }); } catch(e) {}
    setJustRegistered(evento.title);
    setTimeout(() => setJustRegistered(null), 3000);
    setSaving(false);
  };

  const handleScan = async (email) => {
    const currentEvent = scanningEvent;
    setScanningEvent(null);
    if (!email || !email.includes('@')) { toast.error('Código QR inválido.'); return; }
    try {
      const users = await base44.entities.User.filter({ email }, "-created_date", 1);
      if (users.length > 0) {
        await base44.entities.Asistencia.create({ user_name: users[0].full_name, user_email: users[0].email, event_name: currentEvent.title, date: new Date().toISOString().split('T')[0], status: "presente" });
        toast.success(`Asistencia registrada para ${users[0].full_name}`);
      } else { toast.error('Usuario no encontrado.'); }
    } catch (e) { toast.error('Error al registrar asistencia.'); }
  };

  const totalAsistencias = asistencia.length;
  const thisMonth = asistencia.filter(a => { try { return a.date?.startsWith(new Date().toISOString().slice(0, 7)); } catch { return false; } }).length;
  const streak = user?.streak || 0;

  const filteredEventos = eventos.filter(e => {
    if (!searchQuery) return true;
    return (e.title||'').toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (!user) {
    return (
      <div className="bg-calm-bg text-calm-ink min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-24 h-24 rounded-full bg-calm-sage/10 flex items-center justify-center mx-auto mb-6 border border-calm-sage/20">
            <Shield size={40} className="text-calm-sage" />
          </motion.div>
          <h2 className="font-serif font-black text-calm-ink text-[28px] mb-4">Registro de Asistencia</h2>
          <p className="font-serif text-calm-muted text-[16px] mb-8">Debes iniciar sesión para registrar tu asistencia.</p>
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-calm-sage text-calm-paper font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:shadow-gold-lg hover:scale-[1.03] active:scale-[0.97] transition-all">Iniciar Sesión</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-calm-bg text-calm-ink min-h-screen">
      <PageHero
        pageId="asistencia" icon={CalendarCheck} tag="CONTROL DE ASISTENCIA" title="Registro de Asistencia"
        subtitle="Marca tu presencia, gana puntos y mantente conectado con la comunidad."
        image="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80"
        mobileTitle="Asistencia"
      />

      <div className="px-6 lg:px-20 max-w-[900px] mx-auto pt-8 relative z-10">
        <MinistryDailyQuest ministryId="asistencia" questTitle="Presente Hoy" questDescription="Registra tu asistencia a un evento o servicio" xpReward={20} />
      </div>

      {/* Stats Bar */}
      <div className="py-8 px-6 relative z-10">
        <div className="max-w-[900px] mx-auto">
          <StatsRow stats={[
            { icon: Trophy, label: "Total Asistencias", value: totalAsistencias, color: "from-amber-500 to-orange-600" },
            { icon: Star, label: "Este Mes", value: thisMonth, color: "from-blue-500 to-cyan-600" },
            { icon: Zap, label: "Racha Activa", value: `${streak}🔥`, color: "from-red-500 to-pink-600" },
          ]} />
        </div>
      </div>

      <div className="max-w-[900px] mx-auto px-6 py-10">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {[
            { id: "registrar", label: "Registrar Asistencia", icon: CalendarCheck },
            { id: "historial", label: "Mi Historial", icon: Clock },
            ...(isLeader ? [
              { id: "equipos", label: "IA Equipos", icon: Brain },
              { id: "dashboard", label: "Dashboard", icon: BarChart3 },
            ] : []),
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 font-sans text-[12px] font-bold px-5 py-2.5 rounded-full border transition-all ${tab === t.id ? "bg-calm-sage text-calm-paper border-calm-sage" : "text-calm-muted border-calm-line hover:border-calm-sage"}`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* Success Toast */}
        <AnimatePresence>
          {justRegistered && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="mb-6 bg-green-500/15 border border-green-500/30 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shrink-0"><CheckCircle size={24} className="text-on-primary" /></div>
              <div>
                <p className="font-serif font-bold text-green-400 text-[16px]">¡Asistencia Registrada!</p>
                <p className="font-sans text-[12px] text-green-400/70">{justRegistered} — +20 Puntos de Fe</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {scanningEvent && <QRScanner onScan={handleScan} onClose={() => setScanningEvent(null)} />}

        {tab === "registrar" && (
          <div>
            {/* Search */}
            <div className="relative mb-6">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar evento..." className="w-full pl-11 pr-4 py-3 bg-calm-paper border border-calm-line rounded-xl text-calm-ink font-sans text-[13px] focus:border-calm-sage outline-none" />
            </div>

            <div className="space-y-4">
              {filteredEventos.length === 0 ? (
                <div className="text-center py-16 bg-calm-paper rounded-2xl border border-calm-line">
                  <CalendarCheck size={40} className="text-calm-muted mx-auto mb-4" />
                  <p className="font-serif text-calm-muted">No hay eventos próximos disponibles.</p>
                </div>
              ) : filteredEventos.map((e, i) => {
                const today = getTodayLocal();
                const asistio = asistencia.find(a => a.event_name === e.title && a.date === today);
                return (
                  <motion.div key={e.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className={`bg-calm-paper border rounded-2xl overflow-hidden transition-all ${asistio ? "border-green-500/30" : "border-calm-line hover:border-calm-sage/30"}`}>
                    <div className="flex gap-5 p-5 items-center">
                      {/* Date Badge */}
                      <div className="bg-calm-sage/10 border border-calm-sage/20 rounded-2xl p-3 text-center min-w-[64px] shrink-0">
                        <p className="font-sans text-[9px] font-bold text-calm-sage uppercase">{e.date?.split('-')[1] ? ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'][parseInt(e.date.split('-')[1])-1] : ''}</p>
                        <p className="font-serif font-black text-calm-ink text-[24px] leading-none">{e.date?.split('-')[2]}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif font-bold text-calm-ink text-[17px] mb-1 truncate">{e.title}</h3>
                        <div className="flex items-center gap-3 font-sans text-[11px] text-calm-muted">
                          {e.time && <span className="flex items-center gap-1"><Clock size={11} /> {e.time}</span>}
                          {e.location && <span className="flex items-center gap-1"><MapPin size={11} /> {e.location}</span>}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        {asistio ? (
                          <div className="flex items-center gap-2 bg-green-500/15 border border-green-500/30 text-green-400 font-sans font-bold text-[11px] px-4 py-2.5 rounded-xl">
                            <CheckCircle size={16} /> Registrado
                          </div>
                        ) : (
                          <button onClick={() => registrar(e)} disabled={saving} className="flex items-center gap-2 bg-calm-sage hover:bg-calm-ink text-calm-paper font-sans font-bold text-[12px] px-5 py-2.5 rounded-xl transition-all shadow-gold disabled:opacity-50">
                            <CalendarCheck size={14} /> Registrar
                          </button>
                        )}
                        {isAdmin && (
                          <button onClick={() => setScanningEvent(e)} className="flex items-center justify-center gap-2 bg-calm-sand/60 hover:bg-calm-sand text-calm-muted border border-calm-line font-sans font-bold text-[10px] px-4 py-2 rounded-xl transition-all">
                            <QrCode size={12} /> Escanear QR
                          </button>
                        )}
                        {isLeader && (
                          <button onClick={async () => {
                            setGeneratingQR(e.id);
                            const res = await base44.functions.invoke('generateEventQR', { eventId: e.id, eventTitle: e.title });
                            setEventQR({ ...res.data, eventName: e.title });
                            setGeneratingQR(null);
                          }} disabled={generatingQR === e.id}
                            className="flex items-center justify-center gap-2 bg-calm-sage/10 hover:bg-calm-sage/20 text-calm-sage border border-calm-sage/20 font-sans font-bold text-[10px] px-4 py-2 rounded-xl transition-all disabled:opacity-40">
                            {generatingQR === e.id ? <Loader2 size={12} className="animate-spin" /> : <QrCode size={12} />} Generar QR
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* QR Modal */}
        {eventQR && (
          <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEventQR(null)}>
            <div className="bg-calm-paper border border-calm-sage/30 rounded-3xl p-6 w-full max-w-[380px] text-center" onClick={e => e.stopPropagation()}>
              <p className="font-sans text-[9px] text-calm-sage font-bold uppercase tracking-[3px] mb-2">QR DINÁMICO</p>
              <h3 className="font-serif font-bold text-calm-ink text-[18px] mb-4">{eventQR.eventName}</h3>
              <img src={eventQR.qr_url} alt="QR" className="w-48 h-48 mx-auto rounded-xl border border-calm-line mb-4" />
              <p className="font-sans text-[10px] text-calm-muted mb-4">Generado: {new Date(eventQR.generated_at).toLocaleString()}</p>
              <div className="flex gap-2">
                <button onClick={() => window.open(eventQR.qr_url, '_blank')} className="flex-1 bg-calm-sage text-calm-paper font-sans font-bold text-[12px] py-2.5 rounded-xl">Descargar</button>
                <button onClick={() => setEventQR(null)} className="flex-1 bg-calm-sand text-calm-ink font-sans font-bold text-[12px] py-2.5 rounded-xl">Cerrar</button>
              </div>
            </div>
          </div>
        )}

        {tab === "equipos" && isLeader && <TeamAttendancePanel />}

        {tab === "dashboard" && isLeader && (
          <div className="text-center py-8">
            <button
              onClick={() => { navigate("/asistencia-dashboard"); window.scrollTo(0, 0); }}
              className="bg-calm-sage text-calm-paper font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-calm-ink transition-all"
            >
              <BarChart3 size={16} className="inline mr-2" />
              Abrir Dashboard Completo
            </button>
          </div>
        )}

        {tab === "historial" && (
          <div>
            <h2 className="font-serif font-bold text-calm-ink text-[20px] mb-6 flex items-center gap-2"><Clock className="text-calm-sage" size={20} /> Historial de Asistencia</h2>
            {asistencia.length === 0 ? (
              <div className="text-center py-16 bg-calm-paper rounded-2xl border border-calm-line">
                <Clock size={40} className="text-calm-muted mx-auto mb-4" />
                <p className="font-serif text-calm-muted">Aún no tienes registros de asistencia.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {asistencia.map((a, i) => (
                  <motion.div key={a.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 bg-calm-paper border border-calm-line rounded-xl p-4 hover:border-calm-sage/20 transition-all">
                    <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center shrink-0">
                      <CheckCircle size={18} className="text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif font-bold text-calm-ink text-[14px] truncate">{a.event_name}</p>
                      <p className="font-sans text-[11px] text-calm-muted">{a.date}</p>
                    </div>
                    <span className="font-sans text-[10px] font-bold text-green-400 bg-green-500/10 px-3 py-1 rounded-full uppercase tracking-wider shrink-0">Presente</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}