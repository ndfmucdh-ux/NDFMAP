import { Users, CalendarCheck, Heart, Award, MessageSquare, Home, TrendingUp, Zap } from "lucide-react";

const STAT_CONFIG = [
  { key: "users", label: "Miembros", icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
  { key: "asistencia", label: "Asistencias", icon: CalendarCheck, color: "text-green-400", bg: "bg-green-400/10" },
  { key: "peticiones", label: "Peticiones Oración", icon: Heart, color: "text-rose-400", bg: "bg-rose-400/10" },
  { key: "voluntarios", label: "Turnos Voluntarios", icon: Award, color: "text-purple-400", bg: "bg-purple-400/10" },
  { key: "casas", label: "Casas de Vida", icon: Home, color: "text-amber-400", bg: "bg-amber-400/10" },
  { key: "testimonios", label: "Testimonios", icon: MessageSquare, color: "text-cyan-400", bg: "bg-cyan-400/10" },
  { key: "devocionales", label: "Devocionales", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  { key: "badges", label: "Badges Otorgados", icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
];

export default function AdminStatsGrid({ stats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STAT_CONFIG.map(s => {
        const Icon = s.icon;
        const value = stats[s.key] ?? 0;
        return (
          <div key={s.key} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 group hover:border-ndfm-gold/30 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${s.bg}`}>
                <Icon size={18} className={s.color} />
              </div>
            </div>
            <p className="font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-1">{s.label}</p>
            <p className="font-serif font-black text-white text-[28px] leading-none">{value.toLocaleString()}</p>
          </div>
        );
      })}
    </div>
  );
}