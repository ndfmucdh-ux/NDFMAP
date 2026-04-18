import { CalendarCheck, Heart, MessageSquare, Award, Zap, DollarSign, BookOpen, Users, HandHeart, FileText } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function PersonTimeline({ data }) {
  if (!data) return null;

  const feed = [];

  (data.attendance || []).forEach(a => feed.push({
    icon: CalendarCheck, color: "text-green-400", bg: "bg-green-500/10",
    text: `Asistió a ${a.event_name || "evento"}`, date: a.created_date, type: "asistencia"
  }));
  (data.donations || []).forEach(d => feed.push({
    icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/10",
    text: `Donación: $${d.amount} — ${d.project_name || "General"}`, date: d.date, type: "donacion"
  }));
  (data.mentorships || []).forEach(m => feed.push({
    icon: BookOpen, color: "text-blue-400", bg: "bg-blue-500/10",
    text: `Mentoría: ${m.area} (${m.status})`, date: m.created_date, type: "mentoria"
  }));
  (data.sessions || []).forEach(s => feed.push({
    icon: Users, color: "text-indigo-400", bg: "bg-indigo-500/10",
    text: `Sesión de mentoría${s.topics ? ": " + s.topics : ""}`, date: s.date, type: "sesion"
  }));
  (data.prayers || []).forEach(p => feed.push({
    icon: Heart, color: "text-rose-400", bg: "bg-rose-500/10",
    text: `Petición de oración: ${p.categoria || "General"}`, date: p.created_date, type: "oracion"
  }));
  (data.voluntarios || []).forEach(v => feed.push({
    icon: HandHeart, color: "text-purple-400", bg: "bg-purple-500/10",
    text: `Voluntario: ${v.area || "Servicio"}`, date: v.created_date, type: "voluntario"
  }));
  (data.registros || []).forEach(r => feed.push({
    icon: FileText, color: "text-cyan-400", bg: "bg-cyan-500/10",
    text: `Registro: ${r.evento}`, date: r.created_date, type: "registro"
  }));
  (data.pastoral || []).forEach(p => feed.push({
    icon: MessageSquare, color: "text-amber-400", bg: "bg-amber-500/10",
    text: `Conversación pastoral (${p.status})`, date: p.last_updated || p.created_date, type: "pastoral"
  }));

  feed.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  if (feed.length === 0) {
    return <p className="text-white/30 font-sans text-[12px] text-center py-8">Sin actividad registrada</p>;
  }

  return (
    <div className="relative">
      <div className="absolute left-[15px] top-0 bottom-0 w-px bg-white/8" />
      {feed.slice(0, 30).map((item, i) => {
        const Icon = item.icon;
        return (
          <div key={i} className="flex items-start gap-3 py-2.5 relative">
            <div className={`w-[30px] h-[30px] rounded-full ${item.bg} border border-white/5 flex items-center justify-center z-10 shrink-0`}>
              <Icon size={13} className={item.color} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="font-sans text-[12px] text-white/70 line-clamp-2">{item.text}</p>
              <p className="font-sans text-[10px] text-white/25 mt-0.5">
                {item.date ? formatDistanceToNow(new Date(item.date), { addSuffix: true, locale: es }) : ""}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}