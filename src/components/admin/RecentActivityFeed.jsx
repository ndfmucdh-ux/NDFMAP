import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { User, Heart, MessageSquare, CalendarCheck, Award, BookOpen, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function RecentActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.User.list("-created_date", 5),
      base44.entities.Testimonio.list("-created_date", 5),
      base44.entities.PeticionOracion.list("-created_date", 5),
      base44.entities.Asistencia.list("-created_date", 5),
      base44.entities.DevocionalComentario.list("-created_date", 5),
    ]).then(([users, testimonios, peticiones, asistencias, comentarios]) => {
      const feed = [];
      
      users.forEach(u => feed.push({
        type: "user", icon: User, color: "text-blue-400",
        text: `${u.full_name || "Nuevo usuario"} se registró`,
        date: u.created_date
      }));
      
      testimonios.forEach(t => feed.push({
        type: "testimonio", icon: MessageSquare, color: "text-green-400",
        text: `Nuevo testimonio de ${t.nombre || "Anónimo"}`,
        date: t.created_date
      }));
      
      peticiones.forEach(p => feed.push({
        type: "peticion", icon: Heart, color: "text-rose-400",
        text: `Petición de oración: ${p.categoria || "General"}`,
        date: p.created_date
      }));

      asistencias.slice(0, 3).forEach(a => feed.push({
        type: "asistencia", icon: CalendarCheck, color: "text-purple-400",
        text: `${a.user_name || "Miembro"} registró asistencia`,
        date: a.created_date
      }));

      comentarios.slice(0, 3).forEach(c => feed.push({
        type: "comentario", icon: BookOpen, color: "text-amber-400",
        text: `${c.user_name || "Usuario"} comentó en devocional`,
        date: c.created_date
      }));

      feed.sort((a, b) => new Date(b.date) - new Date(a.date));
      setActivities(feed.slice(0, 12));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
        <div className="flex justify-center py-8">
          <div className="w-6 h-6 border-3 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
      <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
        <Clock size={18} className="text-ndfm-gold" /> Actividad Reciente
      </h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {activities.map((a, i) => {
          const Icon = a.icon;
          const timeAgo = a.date ? formatDistanceToNow(new Date(a.date), { addSuffix: true, locale: es }) : "";
          return (
            <div key={i} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
              <div className="p-1.5 rounded-lg bg-white/5 shrink-0 mt-0.5">
                <Icon size={14} className={a.color} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[12px] text-white/70 line-clamp-1">{a.text}</p>
                <p className="font-sans text-[10px] text-white/30 mt-0.5">{timeAgo}</p>
              </div>
            </div>
          );
        })}
        {activities.length === 0 && (
          <p className="text-center text-[12px] text-white/30 py-4">Sin actividad reciente</p>
        )}
      </div>
    </div>
  );
}