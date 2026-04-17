import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X, User, Mail, Calendar, Shield, Zap, Heart, MessageSquare, CalendarCheck, BookOpen, Award, Clock, Phone } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { es } from "date-fns/locale";

const ROLE_LABELS = {
  admin: "Admin", user: "Miembro", pastor: "Pastor", lider: "Líder",
  worship_leader: "Adoración", av_team: "A/V", production: "Producción",
  floor_manager: "Floor Mgr", mentor: "Mentor",
};

export default function PersonDetailPanel({ person, onClose }) {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!person) return;
    const email = person.email;
    Promise.allSettled([
      base44.entities.Asistencia.filter({ user_email: email }, "-created_date", 10),
      base44.entities.PeticionOracion.filter({ created_by: email }, "-created_date", 5),
      base44.entities.Testimonio.filter({ created_by: email }, "-created_date", 5),
      base44.entities.TurnoVoluntario.filter({ voluntario_email: email }, "-created_date", 5),
      base44.entities.UserBadge.filter({ user_email: email }, "-created_date", 10),
    ]).then(results => {
      const feed = [];
      const vals = results.map(r => r.status === "fulfilled" ? r.value : []);
      vals[0].forEach(a => feed.push({ icon: CalendarCheck, color: "text-green-400", text: `Asistió a ${a.event_name || "evento"}`, date: a.created_date }));
      vals[1].forEach(p => feed.push({ icon: Heart, color: "text-rose-400", text: `Petición: ${p.categoria || "General"}`, date: p.created_date }));
      vals[2].forEach(t => feed.push({ icon: MessageSquare, color: "text-cyan-400", text: `Testimonio compartido`, date: t.created_date }));
      vals[3].forEach(v => feed.push({ icon: Award, color: "text-purple-400", text: `Voluntario: ${v.area || "Servicio"}`, date: v.created_date }));
      vals[4].forEach(b => feed.push({ icon: Zap, color: "text-yellow-400", text: `Badge: ${b.badge_name || "Logro"}`, date: b.created_date }));
      feed.sort((a, b) => new Date(b.date) - new Date(a.date));
      setActivity(feed.slice(0, 20));
      setLoading(false);
    });
  }, [person]);

  if (!person) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end lg:items-center justify-center" onClick={onClose}>
      <div className="bg-ndfm-surface border-t lg:border border-ndfm-gold/20 rounded-t-3xl lg:rounded-3xl w-full max-w-[550px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-ndfm-surface border-b border-white/8 p-5 flex items-center gap-4 z-10 rounded-t-3xl">
          <div className="w-14 h-14 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/30 flex items-center justify-center overflow-hidden shrink-0">
            {person.avatar_url ? <img src={person.avatar_url} className="w-full h-full object-cover" /> : <User size={24} className="text-ndfm-gold" />}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-serif font-bold text-white text-[18px] truncate">{person.full_name || "Sin nombre"}</h3>
            <span className="inline-block px-2 py-0.5 rounded-full font-sans text-[9px] font-bold bg-ndfm-gold/20 text-ndfm-gold mt-1">
              {ROLE_LABELS[person.role] || person.role || "Miembro"}
            </span>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Contact Info */}
          <div className="space-y-2">
            <h4 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">Contacto</h4>
            <div className="flex items-center gap-2 font-sans text-[12px] text-white/60"><Mail size={13} className="text-white/30" /> {person.email}</div>
            {person.phone && <div className="flex items-center gap-2 font-sans text-[12px] text-white/60"><Phone size={13} className="text-white/30" /> {person.phone}</div>}
            <div className="flex items-center gap-2 font-sans text-[12px] text-white/60"><Calendar size={13} className="text-white/30" /> Registrado: {person.created_date ? format(new Date(person.created_date), "d MMM yyyy", { locale: es }) : "—"}</div>
          </div>

          {/* Custom Fields */}
          {(person.points || person.spiritual_level || person.ministry) && (
            <div className="space-y-2">
              <h4 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px]">Datos Adicionales</h4>
              <div className="grid grid-cols-2 gap-2">
                {person.points > 0 && (
                  <div className="bg-white/3 rounded-xl p-3">
                    <p className="font-sans text-[9px] text-white/30 uppercase">Puntos de Fe</p>
                    <p className="font-sans text-[16px] font-bold text-ndfm-gold flex items-center gap-1"><Zap size={14} /> {person.points}</p>
                  </div>
                )}
                {person.spiritual_level && (
                  <div className="bg-white/3 rounded-xl p-3">
                    <p className="font-sans text-[9px] text-white/30 uppercase">Nivel</p>
                    <p className="font-sans text-[14px] font-bold text-white">{person.spiritual_level}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Activity Timeline */}
          <div>
            <h4 className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[2px] mb-3 flex items-center gap-2">
              <Clock size={12} /> Historial de Actividad
            </h4>
            {loading ? (
              <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
            ) : activity.length === 0 ? (
              <p className="text-white/30 font-sans text-[12px] text-center py-6">Sin actividad registrada</p>
            ) : (
              <div className="space-y-0 relative">
                <div className="absolute left-[15px] top-0 bottom-0 w-px bg-white/8" />
                {activity.map((a, i) => {
                  const Icon = a.icon;
                  return (
                    <div key={i} className="flex items-start gap-3 py-2 relative">
                      <div className="w-[30px] h-[30px] rounded-full bg-ndfm-surface border border-white/10 flex items-center justify-center z-10 shrink-0">
                        <Icon size={13} className={a.color} />
                      </div>
                      <div className="flex-1 min-w-0 pt-1">
                        <p className="font-sans text-[12px] text-white/70 line-clamp-1">{a.text}</p>
                        <p className="font-sans text-[10px] text-white/25 mt-0.5">
                          {a.date ? formatDistanceToNow(new Date(a.date), { addSuffix: true, locale: es }) : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}