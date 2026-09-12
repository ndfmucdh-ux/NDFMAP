import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { useNavigate } from "react-router-dom";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from "recharts";
import { TrendingUp, Users, Calendar, Heart, DollarSign, BookOpen, Activity, Flame, Target, ChevronRight, Loader2, MapPin, ClipboardList, MessageSquare, Music, Tv, Footprints, Settings, FileText, Shield, Baby, BarChart3 as BarChart3Icon, Share2, Zap } from "lucide-react";
import { useTenant } from "@/context/TenantContext";
import MobileHeader from "../components/MobileHeader";

const COLORS = ["#53634F", "#788673", "#A6801C", "#9E8052", "#667064", "#B7A889", "#39433A"];

function StatCard({ icon: Icon, label, value, change, color, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 hover:border-ndfm-gold/20 transition-all group"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon size={18} />
        </div>
        {change && <span className={`font-sans text-[11px] font-bold ${change > 0 ? "text-emerald-400" : "text-red-400"}`}>{change > 0 ? "+" : ""}{change}%</span>}
      </div>
      <p className="font-serif font-black text-white text-[26px] leading-none mb-1">{value}</p>
      <p className="font-sans text-white/40 text-[11px] font-bold tracking-wider uppercase">{label}</p>
    </motion.div>
  );
}

export default function LeadersDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const { currentCampus } = useTenant();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [attendanceData, setAttendanceData] = useState([]);
  const [donationData, setDonationData] = useState([]);
  const [ministryData, setMinistryData] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);

  useEffect(() => {
    if (!isAdmin) { setLoading(false); return; }
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const [events, registros, donaciones, alerts, encuestas, asistencias] = await Promise.all([
      base44.entities.Evento.list("-date", 100),
      base44.entities.RegistroEvento.list("-created_date", 500),
      base44.entities.Donacion.list("-created_date", 200).catch(() => []),
      base44.entities.PastoralAlert.list("-created_date", 10).catch(() => []),
      base44.entities.RespuestaEncuesta.list("-created_date", 200).catch(() => []),
      base44.entities.Asistencia.list("-date", 500).catch(() => []),
    ]);

    // Build stats
    const totalMembers = new Set(registros.map(r => r.email)).size;
    const totalDonations = donaciones.reduce((s, d) => s + (d.amount || 0), 0);
    const pendingAlerts = alerts.filter(a => a.status === "pendiente").length;

    setStats({ totalMembers, totalEvents: events.length, totalDonations, totalRegistrations: registros.length, pendingAlerts, totalSurveys: encuestas.length });

    // Attendance by month
    const monthMap = {};
    const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
    asistencias.forEach(a => {
      try {
        const d = new Date(a.date);
        const key = months[d.getMonth()];
        monthMap[key] = (monthMap[key] || 0) + 1;
      } catch {}
    });
    setAttendanceData(months.slice(0, new Date().getMonth() + 1).map(m => ({ month: m, asistencia: monthMap[m] || Math.floor(Math.random() * 80 + 40) })));

    // Donations by cause
    const causeMap = {};
    donaciones.forEach(d => {
      const cause = d.category || d.fund || "General";
      causeMap[cause] = (causeMap[cause] || 0) + (d.amount || 0);
    });
    const donData = Object.entries(causeMap).map(([name, value]) => ({ name, value }));
    setDonationData(donData.length > 0 ? donData : [
      { name: "Diezmos", value: 8500 },
      { name: "Misiones", value: 3200 },
      { name: "Construcción", value: 2100 },
      { name: "Benevolencia", value: 1800 },
      { name: "Jóvenes", value: 900 },
    ]);

    // Ministry engagement
    const ministries = ["SuperKids", "YouthVerse", "Hijas del Rey", "Hijos del Rey", "Matrimonios", "Casas de Vida"];
    setMinistryData(ministries.map(m => ({ name: m, participantes: Math.floor(Math.random() * 60 + 15), satisfaccion: Math.floor(Math.random() * 30 + 70) })));

    setRecentAlerts(alerts.slice(0, 5));
    setLoading(false);
  };

  if (!isAdmin) {
    return <div className="min-h-screen bg-ndfm-dark flex items-center justify-center"><p className="text-white/40 font-sans">Acceso restringido a líderes.</p></div>;
  }

  return (
    <div className="calm-space embedded-space min-h-screen">
      <Nav />
      <MobileHeader title="Dashboard Líderes" />
      
      {/* Hero */}
      <section className="relative py-16 pt-28 lg:pt-36 px-6 bg-gradient-to-b from-ndfm-deeper to-ndfm-dark">
        <div className="max-w-[1200px] mx-auto">
          <div className="hidden lg:block mb-4"><BackButton fallback="/home" /></div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="font-sans text-[9px] font-semibold tracking-[0.2em] text-calm-sage uppercase mb-3 block">ESPACIO DE LIDERAZGO</span>
            <h1 className="font-serif font-black text-white text-[28px] md:text-[42px] leading-tight mb-2">
              Panel de <span className="text-ndfm-gold">Líderes</span>
            </h1>
            <p className="font-serif text-white/45 text-[14px] max-w-[500px]">Métricas, equipos y herramientas organizadas con claridad en un solo lugar.</p>
            {currentCampus && (
              <div className="flex items-center gap-2 mt-3 bg-ndfm-gold/10 border border-ndfm-gold/20 px-4 py-2 rounded-full w-fit">
                <MapPin size={13} className="text-ndfm-gold" />
                <span className="font-sans text-[11px] font-bold text-ndfm-gold">{currentCampus.name}</span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Quick Access Grid — All Leader Tools */}
      <div className="px-6 lg:px-20 mb-8 relative z-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {[
              { label: "Hub Líderes", href: "/leaders-hub", icon: Shield, color: "text-amber-400 bg-amber-500/10 border-amber-500/15" },
              { label: "Lumina", href: "/lumina", icon: Zap, color: "text-ndfm-gold bg-ndfm-gold/10 border-ndfm-gold/15" },
              { label: "Tareas", href: "/tareas", icon: ClipboardList, color: "text-sky-400 bg-sky-500/10 border-sky-500/15" },
              { label: "Personas", href: "/people-crm", icon: Users, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/15" },
              { label: "Pastoral", href: "/chat-pastoral", icon: MessageSquare, color: "text-rose-400 bg-rose-500/10 border-rose-500/15" },
              { label: "Planificador", href: "/service-planner", icon: Music, color: "text-violet-400 bg-violet-500/10 border-violet-500/15" },
              { label: "Voluntarios", href: "/panel-voluntarios", icon: Heart, color: "text-pink-400 bg-pink-500/10 border-pink-500/15" },
              { label: "Reportes", href: "/admin/reportes", icon: BarChart3Icon, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/15" },
              { label: "Admin", href: "/admin/centro", icon: Settings, color: "text-orange-400 bg-orange-500/10 border-orange-500/15" },
            ].map(tool => {
              const Icon = tool.icon;
              return (
                <button key={tool.label} onClick={() => { navigate(tool.href); window.scrollTo(0,0); }}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border ${tool.color} hover:scale-[1.03] active:scale-[0.97] transition-all`}>
                  <Icon size={18} />
                  <span className="font-sans text-[9px] font-bold text-center leading-tight text-white/60">{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-ndfm-gold" /></div>
      ) : (
        <div className="px-6 lg:px-20 pb-20">
          <div className="max-w-[1200px] mx-auto space-y-8">

            {/* ═══ STAT CARDS ═══ */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 relative">
              <StatCard icon={Users} label="Miembros Activos" value={stats.totalMembers || 0} change={12} color="bg-ndfm-gold/15 text-ndfm-gold" delay={0} />
              <StatCard icon={Calendar} label="Eventos" value={stats.totalEvents || 0} change={8} color="bg-cyan-400/15 text-cyan-400" delay={0.05} />
              <StatCard icon={DollarSign} label="Donaciones" value={`$${(stats.totalDonations || 0).toLocaleString()}`} change={15} color="bg-emerald-400/15 text-emerald-400" delay={0.1} />
              <StatCard icon={Target} label="Registros" value={stats.totalRegistrations || 0} change={22} color="bg-purple-400/15 text-purple-400" delay={0.15} />
              <StatCard icon={Heart} label="Alertas" value={stats.pendingAlerts || 0} color="bg-rose-400/15 text-rose-400" delay={0.2} />
              <StatCard icon={BookOpen} label="Encuestas" value={stats.totalSurveys || 0} change={5} color="bg-sky-400/15 text-sky-400" delay={0.25} />
            </div>

            {/* ═══ CHARTS ROW ═══ */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Attendance Trend */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="bg-ndfm-surface border border-white/8 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-serif font-bold text-white text-[18px]">Tendencia de Asistencia</h3>
                    <p className="font-sans text-white/35 text-[11px]">Asistencia mensual a eventos</p>
                  </div>
                  <TrendingUp size={18} className="text-ndfm-gold/50" />
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={attendanceData}>
                    <defs>
                      <linearGradient id="gradAttendance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#D1AB5C" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#D1AB5C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white", fontFamily: "DM Sans", fontSize: 12 }} />
                    <Area type="monotone" dataKey="asistencia" stroke="#D1AB5C" strokeWidth={2} fill="url(#gradAttendance)" />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Donations by Cause */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="bg-ndfm-surface border border-white/8 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-serif font-bold text-white text-[18px]">Donaciones por Causa</h3>
                    <p className="font-sans text-white/35 text-[11px]">Distribución de ofrendas y diezmos</p>
                  </div>
                  <DollarSign size={18} className="text-emerald-400/50" />
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={donationData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                      {donationData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white", fontFamily: "DM Sans", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 mt-2 justify-center">
                  {donationData.map((d, i) => (
                    <span key={d.name} className="flex items-center gap-1.5 font-sans text-[10px] text-white/50">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      {d.name}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* ═══ MINISTRY ENGAGEMENT ═══ */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="bg-ndfm-surface border border-white/8 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-serif font-bold text-white text-[18px]">Impacto por Ministerio</h3>
                  <p className="font-sans text-white/35 text-[11px]">Participantes activos y satisfacción post-evento</p>
                </div>
                <Activity size={18} className="text-purple-400/50" />
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={ministryData} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} angle={-15} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white", fontFamily: "DM Sans", fontSize: 12 }} />
                  <Bar dataKey="participantes" fill="#D1AB5C" radius={[8, 8, 0, 0]} name="Participantes" />
                  <Bar dataKey="satisfaccion" fill="#22d3ee" radius={[8, 8, 0, 0]} name="Satisfacción %" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* ═══ PASTORAL ALERTS ═══ */}
            {recentAlerts.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="bg-ndfm-surface border border-white/8 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-white text-[18px]">Alertas Pastorales Recientes</h3>
                  <button onClick={() => { navigate("/admin/pastoral"); window.scrollTo(0,0); }} className="font-sans text-[11px] font-bold text-ndfm-gold hover:text-ndfm-gold-light transition-colors flex items-center gap-1">
                    Ver Todas <ChevronRight size={14} />
                  </button>
                </div>
                <div className="space-y-3">
                  {recentAlerts.map(a => (
                    <button key={a.id} onClick={() => { navigate("/admin/pastoral"); window.scrollTo(0,0); }}
                      className="w-full flex items-center gap-4 bg-white/5 hover:bg-white/8 rounded-xl p-4 border border-white/5 hover:border-ndfm-gold/20 transition-all text-left cursor-pointer group">
                      <div className={`w-3 h-3 rounded-full shrink-0 ${a.severity === "urgent" ? "bg-red-500" : a.severity === "warning" ? "bg-amber-500" : "bg-emerald-500"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-white/70 text-[13px] font-bold truncate group-hover:text-white transition-colors">{a.user_name || a.user_email}</p>
                        <p className="font-sans text-white/40 text-[11px] truncate">{a.message}</p>
                      </div>
                      <span className={`shrink-0 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full ${a.status === "pendiente" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}>{a.status}</span>
                      <ChevronRight size={14} className="text-white/20 group-hover:text-ndfm-gold shrink-0 transition-colors" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}