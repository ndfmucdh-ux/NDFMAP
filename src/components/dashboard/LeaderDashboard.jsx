import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { motion } from "framer-motion";
import { Users, Home, BookOpen, TrendingUp, Calendar, Heart, BarChart3, ChevronRight, Bell, Megaphone, Sliders } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PushNotificationPanel from "../admin/PushNotificationPanel";
import SliderEditor from "../admin/SliderEditor";

function StatCard({ icon: Icon, label, value, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-ndfm-surface border border-white/8 rounded-2xl p-4 flex items-center gap-4 hover:border-ndfm-gold/20 transition-all"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
      <div>
        <p className="font-sans text-[22px] font-black text-white leading-none">{value}</p>
        <p className="font-sans text-[10px] text-white/40 font-bold mt-1">{label}</p>
      </div>
    </motion.div>
  );
}

export default function LeaderDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  const [stats, setStats] = useState({ members: 0, casas: 0, events: 0, prayers: 0, sermons: 0, attendance: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [showPush, setShowPush] = useState(false);
  const [showSlider, setShowSlider] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      base44.entities.User.list("-created_date", 200).catch(() => []),
      base44.entities.CasaDeVida.list("-created_date", 50).catch(() => []),
      base44.entities.Evento.list("-date", 20).catch(() => []),
      base44.entities.PeticionOracion.list("-created_date", 50).catch(() => []),
      base44.entities.Sermon.list("-created_date", 200).catch(() => []),
      base44.entities.Asistencia.list("-date", 100).catch(() => []),
    ]).then(([users, casas, events, prayers, sermons, attendance]) => {
      setStats({
        members: users.length,
        casas: casas.length,
        events: events.length,
        prayers: prayers.length,
        sermons: sermons.length,
        attendance: attendance.length,
      });
      // Combine recent items
      const activities = [
        ...users.slice(0, 3).map(u => ({ type: "member", text: `${u.full_name || u.email} se unió`, date: u.created_date })),
        ...prayers.filter(p => p.status === "respondida").slice(0, 2).map(p => ({ type: "prayer", text: `Oración respondida: ${p.texto?.substring(0, 40)}...`, date: p.created_date })),
        ...events.slice(0, 2).map(e => ({ type: "event", text: `Evento: ${e.title}`, date: e.date })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
      setRecentActivity(activities);
    });
  }, [isAdmin]);

  if (!isAdmin) return null;

  const quickLinks = [
    { label: "Casas de Vida", icon: Home, href: "/casa-dashboard", desc: "Reportes y métricas" },
    { label: "Personas CRM", icon: Users, href: "/people-crm", desc: "Gestión de miembros" },
    { label: "Planificador", icon: Calendar, href: "/admin/planificador", desc: "Eventos & logística" },
    { label: "Discipulado", icon: BookOpen, href: "/clases-discipulado", desc: "Clases & progreso" },
    { label: "Reportes", icon: BarChart3, href: "/admin/reportes", desc: "Análisis completo" },
    { label: "Pastoral", icon: Heart, href: "/admin/pastoral", desc: "Cuidado pastoral" },
  ];

  const activityIcons = { member: Users, prayer: Heart, event: Calendar };

  return (
    <section className="py-6 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="font-sans text-[10px] font-black tracking-[3px] text-ndfm-gold uppercase">PANEL DE LIDERAZGO</span>
              <h2 className="font-serif font-black text-white text-[24px] md:text-[32px] mt-1">Dashboard</h2>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowSlider(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/30 font-sans text-[11px] font-bold transition-all">
                <Sliders size={13} /> Slider
              </button>
              <button onClick={() => setShowPush(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-ndfm-gold/15 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[11px] font-bold hover:bg-ndfm-gold/25 transition-all">
                <Megaphone size={13} /> Notificar
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
          <StatCard icon={Users} label="Miembros" value={stats.members} color="bg-sky-500/20" delay={0} />
          <StatCard icon={Home} label="Casas de Vida" value={stats.casas} color="bg-emerald-500/20" delay={0.05} />
          <StatCard icon={Calendar} label="Eventos" value={stats.events} color="bg-amber-500/20" delay={0.1} />
          <StatCard icon={Heart} label="Peticiones" value={stats.prayers} color="bg-rose-500/20" delay={0.15} />
          <StatCard icon={BookOpen} label="Sermones" value={stats.sermons} color="bg-purple-500/20" delay={0.2} />
          <StatCard icon={TrendingUp} label="Asistencias" value={stats.attendance} color="bg-teal-500/20" delay={0.25} />
        </div>

        {/* Quick Links + Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quick Links */}
          <div>
            <h3 className="font-sans text-[11px] font-black text-white/40 uppercase tracking-wider mb-3">Accesos Rápidos</h3>
            <div className="space-y-2">
              {quickLinks.map(link => (
                <button key={link.label} onClick={() => { navigate(link.href); window.scrollTo(0, 0); }} className="w-full flex items-center gap-3 bg-ndfm-surface border border-white/6 rounded-xl p-3 hover:border-ndfm-gold/25 transition-all group text-left">
                  <link.icon size={16} className="text-ndfm-gold shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-[12px] text-white font-bold group-hover:text-ndfm-gold transition-colors">{link.label}</p>
                    <p className="font-sans text-[10px] text-white/30">{link.desc}</p>
                  </div>
                  <ChevronRight size={14} className="text-white/20" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className="font-sans text-[11px] font-black text-white/40 uppercase tracking-wider mb-3">Actividad Reciente</h3>
            <div className="bg-ndfm-surface border border-white/6 rounded-2xl p-4 space-y-3">
              {recentActivity.length === 0 ? (
                <p className="font-sans text-[12px] text-white/30 text-center py-4">Cargando actividad...</p>
              ) : recentActivity.map((a, i) => {
                const Icon = activityIcons[a.type] || Bell;
                return (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={12} className="text-ndfm-gold" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-[12px] text-white/70 leading-snug">{a.text}</p>
                      <p className="font-sans text-[9px] text-white/25 mt-0.5">{a.date ? new Date(a.date).toLocaleDateString('es') : ''}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {showPush && <PushNotificationPanel onClose={() => setShowPush(false)} />}
        {showSlider && <SliderEditor onClose={() => setShowSlider(false)} />}
      </div>
    </section>
  );
}