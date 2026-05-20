import { useState, useEffect } from "react";
import { Clock, CalendarDays, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function VolunteerShiftsCard() {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    base44.entities.TurnoVoluntario.filter({ voluntario_email: user.email }, "-date", 20)
      .then(res => {
        // Show upcoming shifts (today or future)
        const today = new Date().toISOString().split("T")[0];
        setShifts(res.filter(s => s.date >= today));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  if (loading) return null;
  if (shifts.length === 0) return null;

  const statusColors = {
    confirmado: "bg-green-500/15 text-green-400 border-green-500/25",
    pendiente: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    disponible: "bg-sky-500/15 text-sky-400 border-sky-500/25",
    completado: "bg-white/5 text-white/40 border-white/10",
  };

  return (
    <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-indigo-500/15 rounded-[2rem] p-5 shadow-[0_0_25px_rgba(99,102,241,0.06)]">
      <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2">
        <Clock size={18} className="text-indigo-400" /> Mis Turnos de Servicio
      </h3>
      <div className="space-y-2.5">
        {shifts.map(s => {
          const sc = statusColors[s.status] || statusColors.pendiente;
          return (
            <div key={s.id} className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0">
                <CalendarDays size={16} className="text-indigo-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[13px] font-bold text-white truncate">{s.area}</p>
                <p className="font-sans text-[11px] text-white/40">{s.date} • {s.time}</p>
              </div>
              <span className={`font-sans text-[9px] font-bold px-2 py-1 rounded-full border capitalize ${sc}`}>
                {s.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}