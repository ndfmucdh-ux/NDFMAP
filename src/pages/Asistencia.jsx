import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { CalendarCheck, Shield, QrCode, CheckCircle, Clock, MapPin, Trophy, Zap, Search, ChevronRight, Star, Brain, Loader2 } from "lucide-react";
import QRScanner from "../components/QRScanner";
import { motion, AnimatePresence } from "framer-motion";
import TeamAttendancePanel from "../components/attendance/TeamAttendancePanel";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function Asistencia() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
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
    const nueva = await base44.entities.Asistencia.create({
      user_name: user.full_name,
      user_email: user.email,
      event_name: evento.title,
      date: today,
      status: "presente"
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
    if (!email || !email.includes('@')) { alert('Código QR inválido.'); return; }
    try {
      const users = await base44.entities.User.filter({ email });
      if (users.length > 0) {
        await base44.entities.Asistencia.create({ user_name: users[0].full_name, user_email: users[0].email, event_name: currentEvent.title, date: new Date().toISOString().split('T')[0], status: "presente" });
        alert(`✅ Asistencia registrada para ${users[0].full_name}`);
      } else { alert('Usuario no encontrado.'); }
    } catch (e) { alert('Error al registrar asistencia.'); }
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
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
          <Shield size={56} className="text-ndfm-gold/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-4">Registro de Asistencia</h2>
          <p className="font-serif text-white/60 text-[16px] mb-8">Debes iniciar sesión para registrar tu asistencia.</p>
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold">Iniciar Sesión</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Asistencia" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader pageId="asistencia" icon={CalendarCheck} defaultTag="CONTROL DE ASISTENCIA" defaultTitle="Registro de Asistencia" defaultSubtitle="Marca tu presencia, gana puntos y mantente conectado con la comunidad." defaultImage="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80" />
      </div>

      <div className="px-6 lg:px-20 max-w-[900px] mx-auto pt-8 relative z-10">
        <MinistryDailyQuest
          ministryId="asistencia"
          questTitle="Presente Hoy"
          questDescription="Registra tu asistencia a un evento o servicio"
          xpReward={20}
        />
      </div>

      {/* Stats Bar */}
      <div className="bg-gradient-to-b from-ndfm-deeper to-ndfm-dark py-8 px-6 -mt-4 relative z-10">
        <div className="max-w-[900px] mx-auto grid grid-cols-3 gap-4">
          {[
            { icon: Trophy, label: "Total Asistencias", value: totalAsistencias, color: "from-amber-500 to-orange-600" },
            { icon: Star, label: "Este Mes", value: thisMonth, color: "from-blue-500 to-cyan-600" },
            { icon: Zap, label: "Racha Activa", value: `${streak}🔥`, color: "from-red-500 to-pink-600" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 text-center relative overflow-hidden">
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${s.color}`} />
              <s.icon size={24} className="text-ndfm-gold mx-auto mb-2" />
              <p className="font-serif font-black text-white text-[28px] leading-none">{s.value}</p>
              <p className="font-sans text-[10px] text-white/40 uppercase tracking-wider mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="max-w-[900px] mx-auto px-6 py-10">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {[
            { id: "registrar", label: "Registrar Asistencia", icon: CalendarCheck },
            { id: "historial", label: "Mi Historial", icon: Clock },
            ...(isLeader ? [{ id: "equipos", label: "IA Equipos", icon: Brain }] : []),
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 font-sans text-[12px] font-bold px-5 py-2.5 rounded-full border transition-all ${tab === t.id ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/50 border-white/15 hover:border-white/30"}`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* Success Toast */}
        <AnimatePresence>
          {justRegistered && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="mb-6 bg-green-500/15 border border-green-500/30 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shrink-0"><CheckCircle size={24} className="text-white" /></div>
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
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar evento..." className="w-full pl-11 pr-4 py-3 bg-ndfm-surface border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            </div>

            <div className="space-y-4">
              {filteredEventos.length === 0 ? (
                <div className="text-center py-16 bg-ndfm-surface rounded-2xl border border-white/5">
                  <CalendarCheck size={40} className="text-white/15 mx-auto mb-4" />
                  <p className="font-serif text-white/40">No hay eventos próximos disponibles.</p>
                </div>
              ) : filteredEventos.map((e, i) => {
                const today = getTodayLocal();
                const asistio = asistencia.find(a => a.event_name === e.title && a.date === today);
                return (
                  <motion.div key={e.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className={`bg-ndfm-surface border rounded-2xl overflow-hidden transition-all ${asistio ? "border-green-500/30" : "border-white/8 hover:border-ndfm-gold/30"}`}>
                    <div className="flex gap-5 p-5 items-center">
                      {/* Date Badge */}
                      <div className="bg-ndfm-gold/10 border border-ndfm-gold/20 rounded-2xl p-3 text-center min-w-[64px] shrink-0">
                        <p className="font-sans text-[9px] font-bold text-ndfm-gold uppercase">{e.date?.split('-')[1] ? ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'][parseInt(e.date.split('-')[1])-1] : ''}</p>
                        <p className="font-serif font-black text-white text-[24px] leading-none">{e.date?.split('-')[2]}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif font-bold text-white text-[17px] mb-1 truncate">{e.title}</h3>
                        <div className="flex items-center gap-3 font-sans text-[11px] text-white/40">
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
                          <button onClick={() => registrar(e)} disabled={saving} className="flex items-center gap-2 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-xl transition-all shadow-gold disabled:opacity-50">
                            <CalendarCheck size={14} /> Registrar
                          </button>
                        )}
                        {isAdmin && (
                          <button onClick={() => setScanningEvent(e)} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white/60 border border-white/10 font-sans font-bold text-[10px] px-4 py-2 rounded-xl transition-all">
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
                            className="flex items-center justify-center gap-2 bg-ndfm-gold/10 hover:bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/20 font-sans font-bold text-[10px] px-4 py-2 rounded-xl transition-all disabled:opacity-40">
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
            <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[380px] text-center" onClick={e => e.stopPropagation()}>
              <p className="font-sans text-[9px] text-ndfm-gold font-bold uppercase tracking-[3px] mb-2">QR DINÁMICO</p>
              <h3 className="font-serif font-bold text-white text-[18px] mb-4">{eventQR.eventName}</h3>
              <img src={eventQR.qr_url} alt="QR" className="w-48 h-48 mx-auto rounded-xl border border-white/10 mb-4" />
              <p className="font-sans text-[10px] text-white/40 mb-4">Generado: {new Date(eventQR.generated_at).toLocaleString()}</p>
              <div className="flex gap-2">
                <button onClick={() => window.open(eventQR.qr_url, '_blank')} className="flex-1 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] py-2.5 rounded-xl">Descargar</button>
                <button onClick={() => setEventQR(null)} className="flex-1 bg-white/10 text-white font-sans font-bold text-[12px] py-2.5 rounded-xl">Cerrar</button>
              </div>
            </div>
          </div>
        )}

        {tab === "equipos" && isLeader && <TeamAttendancePanel />}

        {tab === "historial" && (
          <div>
            <h2 className="font-serif font-bold text-white text-[20px] mb-6 flex items-center gap-2"><Clock className="text-ndfm-gold" size={20} /> Historial de Asistencia</h2>
            {asistencia.length === 0 ? (
              <div className="text-center py-16 bg-ndfm-surface rounded-2xl border border-white/5">
                <Clock size={40} className="text-white/15 mx-auto mb-4" />
                <p className="font-serif text-white/40">Aún no tienes registros de asistencia.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {asistencia.map((a, i) => (
                  <motion.div key={a.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 bg-ndfm-surface border border-white/5 rounded-xl p-4 hover:border-ndfm-gold/20 transition-all">
                    <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center shrink-0">
                      <CheckCircle size={18} className="text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif font-bold text-white text-[14px] truncate">{a.event_name}</p>
                      <p className="font-sans text-[11px] text-white/40">{a.date}</p>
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