import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Users, TrendingUp, Heart, BookOpen, MessageCircle, AlertTriangle } from "lucide-react";

export default function LeaderHealthDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [solicitudes, sesiones, tareas, mensajes] = await Promise.all([
          base44.entities.MentoriaSolicitud.list("-created_date", 200),
          base44.entities.MentoriaSesion.list("-date", 500),
          base44.entities.MentoriaTarea.list("-created_date", 500),
          base44.entities.MensajeChat.list("-created_date", 100)
        ]);

        const activas = solicitudes.filter(s => s.status === "activa");
        const pendientes = solicitudes.filter(s => s.status === "pendiente");
        const tareasCompletas = tareas.filter(t => t.completed);
        const taskRate = tareas.length > 0 ? Math.round((tareasCompletas.length / tareas.length) * 100) : 0;

        // Group sessions by mentor
        const mentorStats = {};
        activas.forEach(sol => {
          const key = sol.mentor_email || "sin_asignar";
          if (!mentorStats[key]) {
            mentorStats[key] = { name: sol.mentor_name || "Sin Asignar", mentees: 0, sessions: 0, lastSession: null };
          }
          mentorStats[key].mentees++;
        });

        sesiones.forEach(sess => {
          const sol = solicitudes.find(s => s.id === sess.solicitud_id);
          if (sol && mentorStats[sol.mentor_email]) {
            mentorStats[sol.mentor_email].sessions++;
            if (!mentorStats[sol.mentor_email].lastSession || sess.date > mentorStats[sol.mentor_email].lastSession) {
              mentorStats[sol.mentor_email].lastSession = sess.date;
            }
          }
        });

        // Inactive mentorships (no session in 14+ days)
        const now = new Date();
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        const inactive = activas.filter(sol => {
          const mentorSessions = sesiones.filter(s => s.solicitud_id === sol.id);
          if (mentorSessions.length === 0) return true;
          const lastDate = new Date(mentorSessions[0].date);
          return lastDate < fourteenDaysAgo;
        });

        setData({
          totalActive: activas.length,
          totalPending: pendientes.length,
          totalSessions: sesiones.length,
          taskCompletionRate: taskRate,
          totalTasks: tareas.length,
          completedTasks: tareasCompletas.length,
          mentorStats: Object.values(mentorStats).sort((a, b) => b.sessions - a.sessions),
          inactiveCount: inactive.length,
          inactiveList: inactive.slice(0, 5),
          recentMessages: mensajes.filter(m => m.canal?.startsWith("mentoria_")).length
        });
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    fetchAll();
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;
  if (!data) return null;

  const statCards = [
    { label: "Mentorías Activas", value: data.totalActive, icon: Users, color: "text-green-400", bg: "bg-green-500/10" },
    { label: "Pendientes", value: data.totalPending, icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-500/10" },
    { label: "Sesiones Totales", value: data.totalSessions, icon: BookOpen, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Mensajes Privados", value: data.recentMessages, icon: MessageCircle, color: "text-purple-400", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Heart className="text-ndfm-gold" size={24} />
        <h2 className="font-serif font-bold text-white text-[22px]">Salud del Programa de Mentoría</h2>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(s => (
          <div key={s.label} className={`${s.bg} border border-white/10 rounded-2xl p-5`}>
            <s.icon size={20} className={s.color} />
            <p className="font-serif font-black text-white text-[28px] mt-2">{s.value}</p>
            <p className="font-sans text-[11px] text-white/50 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Task Completion */}
      <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6">
        <div className="flex justify-between items-end mb-3">
          <h3 className="font-serif font-bold text-white text-[16px]">Tasa de Completación de Metas</h3>
          <span className="font-serif font-black text-ndfm-gold text-[24px]">{data.taskCompletionRate}%</span>
        </div>
        <div className="relative h-3 bg-white/10 rounded-full overflow-hidden">
          <div className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-ndfm-gold/50 to-ndfm-gold rounded-full transition-all duration-1000" style={{ width: `${data.taskCompletionRate}%` }} />
        </div>
        <p className="font-sans text-[11px] text-white/40 mt-2">{data.completedTasks} de {data.totalTasks} metas completadas</p>
      </div>

      {/* Mentor Leaderboard */}
      <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6">
        <h3 className="font-serif font-bold text-white text-[16px] mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-ndfm-gold" /> Rendimiento de Mentores
        </h3>
        <div className="space-y-3">
          {data.mentorStats.map((m, i) => (
            <div key={i} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/5">
              <span className="font-sans font-black text-ndfm-gold text-[16px] w-8 text-center">{i + 1}</span>
              <div className="flex-1">
                <p className="font-sans font-bold text-white text-[13px]">{m.name}</p>
                <p className="font-sans text-[10px] text-white/40">{m.mentees} aprendiz(ces) · {m.sessions} sesiones</p>
              </div>
              {m.lastSession && (
                <span className="font-sans text-[9px] text-white/30 bg-white/5 px-2 py-1 rounded-full">
                  Última: {new Date(m.lastSession).toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>
          ))}
          {data.mentorStats.length === 0 && <p className="text-white/30 text-[13px] text-center py-4">No hay mentores activos.</p>}
        </div>
      </div>

      {/* Inactive Alert */}
      {data.inactiveCount > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
          <h3 className="font-serif font-bold text-red-400 text-[16px] mb-2 flex items-center gap-2">
            <AlertTriangle size={18} /> {data.inactiveCount} Mentorías Inactivas
          </h3>
          <p className="font-sans text-[12px] text-white/50 mb-4">Estas mentorías no han tenido sesiones en los últimos 14 días:</p>
          <div className="space-y-2">
            {data.inactiveList.map(sol => (
              <div key={sol.id} className="flex items-center gap-3 bg-black/20 p-3 rounded-xl">
                <span className="font-sans text-[12px] text-white">{sol.user_name}</span>
                <span className="font-sans text-[10px] text-white/30">→</span>
                <span className="font-sans text-[12px] text-ndfm-gold">{sol.mentor_name || "Sin asignar"}</span>
                <span className="ml-auto font-sans text-[9px] text-red-400 bg-red-500/20 px-2 py-1 rounded-full">{sol.area}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}