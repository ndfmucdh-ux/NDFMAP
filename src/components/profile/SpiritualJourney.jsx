import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { BookOpen, Calendar, HandHeart, ChevronRight, Flame, Clock } from "lucide-react";

export default function SpiritualJourney({ user }) {
  const navigate = useNavigate();
  const [devos, setDevos] = useState([]);
  const [events, setEvents] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }, "-created_date", 10).catch(() => []),
      base44.entities.Asistencia.filter({ user_email: user.email }, "-date", 15).catch(() => []),
      base44.entities.TurnoVoluntario.filter({ voluntario_email: user.email }, "-date", 10).catch(() => []),
    ]).then(([d, e, s]) => {
      setDevos(d);
      setEvents(e);
      setShifts(s);
      setLoading(false);
    });
  }, [user]);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-violet-500/15 rounded-[2rem] p-6">
        <div className="flex justify-center py-8">
          <div className="w-6 h-6 border-2 border-white/10 border-t-violet-400 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const totalItems = devos.length + events.length + shifts.length;

  return (
    <div className="bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border border-violet-500/15 rounded-[2rem] p-5 lg:p-6 shadow-[0_0_30px_rgba(139,92,246,0.06)]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/25 to-purple-600/15 flex items-center justify-center shadow-[0_0_12px_rgba(139,92,246,0.2)]">
          <Flame size={18} className="text-violet-400" />
        </div>
        <div>
          <h3 className="font-sans font-black text-white text-[15px]">Mi Camino Espiritual</h3>
          <p className="font-sans text-[9px] text-white/30">{totalItems} registros en tu caminar</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        <StatPill icon={BookOpen} count={devos.length} label="Devocionales" color="text-sky-400" bg="bg-sky-500/10 border-sky-500/15" />
        <StatPill icon={Calendar} count={events.length} label="Eventos" color="text-emerald-400" bg="bg-emerald-500/10 border-emerald-500/15" />
        <StatPill icon={HandHeart} count={shifts.length} label="Servicio" color="text-amber-400" bg="bg-amber-500/10 border-amber-500/15" />
      </div>

      {/* Timeline */}
      <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1" style={{ scrollbarWidth: "none" }}>
        {devos.length === 0 && events.length === 0 && shifts.length === 0 && (
          <div className="text-center py-6">
            <p className="font-sans text-[12px] text-white/30">Tu camino espiritual comenzará pronto...</p>
            <button onClick={() => navigate("/devocionales")} className="mt-3 font-sans text-[11px] font-bold text-violet-400 hover:text-violet-300">
              Empieza con un devocional →
            </button>
          </div>
        )}

        {devos.map(d => (
          <JourneyItem
            key={`d-${d.id}`}
            icon={BookOpen}
            color="text-sky-400"
            bg="bg-sky-500/10"
            title={d.devocional_title || "Devocional"}
            sub="Devocional leído"
            date={d.created_date}
            onClick={() => navigate(`/devocionales?id=${d.devocional_id}`)}
          />
        ))}

        {events.map(e => (
          <JourneyItem
            key={`e-${e.id}`}
            icon={Calendar}
            color="text-emerald-400"
            bg="bg-emerald-500/10"
            title={e.event_name}
            sub={e.category || "Evento"}
            date={e.date}
            onClick={() => navigate("/calendario")}
          />
        ))}

        {shifts.map(s => (
          <JourneyItem
            key={`s-${s.id}`}
            icon={HandHeart}
            color="text-amber-400"
            bg="bg-amber-500/10"
            title={s.area}
            sub={`Voluntariado · ${s.status}`}
            date={s.date}
            onClick={() => navigate("/voluntarios")}
          />
        ))}
      </div>
    </div>
  );
}

function StatPill({ icon: Icon, count, label, color, bg }) {
  return (
    <div className={`flex flex-col items-center py-2.5 rounded-xl border ${bg}`}>
      <Icon size={14} className={color} />
      <span className={`font-sans font-black text-[16px] ${color} mt-1`}>{count}</span>
      <span className="font-sans text-[8px] text-white/30 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function JourneyItem({ icon: Icon, color, bg, title, sub, date, onClick }) {
  const formatted = date ? new Date(date).toLocaleDateString("es-US", { month: "short", day: "numeric" }) : "";
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] hover:border-white/[0.1] transition-all text-left active:scale-[0.98]"
    >
      <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
        <Icon size={14} className={color} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-sans font-semibold text-white text-[13px] truncate">{title}</p>
        <p className="font-sans text-[9px] text-white/30">{sub}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {formatted && <span className="font-sans text-[9px] text-white/20">{formatted}</span>}
        <ChevronRight size={12} className="text-white/15" />
      </div>
    </button>
  );
}