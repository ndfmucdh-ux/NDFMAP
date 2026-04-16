import { Users, BookOpen, Home, TrendingUp } from "lucide-react";

export default function CrecimientoStats({ data }) {
  const { members, attendance, planProgress, casas } = data;

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthStr = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;

  const newThisMonth = members.filter(m => m.created_date && m.created_date.startsWith(thisMonth)).length;
  const newLastMonth = members.filter(m => m.created_date && m.created_date.startsWith(lastMonthStr)).length;
  const memberGrowth = newLastMonth > 0 ? Math.round(((newThisMonth - newLastMonth) / newLastMonth) * 100) : newThisMonth > 0 ? 100 : 0;

  const completedPlans = planProgress.filter(p => p.completed).length;
  const activePlans = planProgress.filter(p => !p.completed).length;

  const uniqueAttendees = new Set(attendance.map(a => a.user_email)).size;

  const stats = [
    { label: "Miembros Totales", value: members.length, icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10", sub: `+${newThisMonth} este mes` },
    { label: "Asistencia Única", value: uniqueAttendees, icon: TrendingUp, color: "text-sky-400", bg: "bg-sky-500/10", sub: `${attendance.length} registros` },
    { label: "Planes Completados", value: completedPlans, icon: BookOpen, color: "text-amber-400", bg: "bg-amber-500/10", sub: `${activePlans} activos` },
    { label: "Casas de Vida", value: casas.length, icon: Home, color: "text-purple-400", bg: "bg-purple-500/10", sub: "Grupos activos" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map(s => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={20} className={s.color} />
            </div>
            <p className="font-sans font-black text-white text-[28px] leading-none">{s.value}</p>
            <p className="font-sans text-[12px] text-white/50 mt-1">{s.label}</p>
            <p className={`font-sans text-[11px] ${s.color} font-bold mt-1`}>{s.sub}</p>
          </div>
        );
      })}
    </div>
  );
}