import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#D1AB5C", "#10B981", "#3B82F6", "#A855F7", "#F43F5E", "#F59E0B"];
const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function getMonthlyData(items, dateField = "created_date", monthsBack = 6) {
  const now = new Date();
  const result = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const count = items.filter(item => {
      const val = item[dateField] || item.created_date || "";
      return val.startsWith(key);
    }).length;
    result.push({ name: MONTHS_ES[d.getMonth()], count });
  }
  return result;
}

export default function CrecimientoCharts({ data }) {
  const { members, attendance, planProgress } = data;

  const membersByMonth = getMonthlyData(members);
  const attendanceByMonth = getMonthlyData(attendance, "date");
  const plansByMonth = getMonthlyData(planProgress, "started_date");

  // Plan completion breakdown
  const completed = planProgress.filter(p => p.completed).length;
  const active = planProgress.filter(p => !p.completed).length;
  const pieData = [
    { name: "Completados", value: completed },
    { name: "En progreso", value: active },
  ].filter(d => d.value > 0);

  const tooltipStyle = {
    contentStyle: { background: "#211F1A", border: "1px solid rgba(209,171,92,0.3)", borderRadius: "12px", fontSize: "12px", fontFamily: "DM Sans" },
    labelStyle: { color: "#D1AB5C" },
  };

  return (
    <div className="space-y-8">
      {/* New Members Chart */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
        <h3 className="font-serif font-bold text-white text-[18px] mb-1">Nuevos Miembros por Mes</h3>
        <p className="font-sans text-[12px] text-white/40 mb-6">Registros de usuarios en los últimos 6 meses</p>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={membersByMonth}>
            <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11, fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="count" fill="#D1AB5C" radius={[8, 8, 0, 0]} name="Nuevos" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
          <h3 className="font-serif font-bold text-white text-[16px] mb-1">Tendencia de Asistencia</h3>
          <p className="font-sans text-[11px] text-white/40 mb-4">Registros de asistencia mensual</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={attendanceByMonth}>
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} />
              <Line type="monotone" dataKey="count" stroke="#10B981" strokeWidth={3} dot={{ fill: "#10B981", r: 4 }} name="Asistencias" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Plans Progress Pie */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
          <h3 className="font-serif font-bold text-white text-[16px] mb-1">Planes de Lectura</h3>
          <p className="font-sans text-[11px] text-white/40 mb-4">Progreso general de la congregación</p>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" stroke="none">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="font-sans text-[12px] text-white/70">{d.name}: <strong className="text-white">{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="font-sans text-[12px] text-white/30 text-center py-8">Sin datos de planes aún</p>
          )}
        </div>
      </div>

      {/* Plans Started Chart */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-6">
        <h3 className="font-serif font-bold text-white text-[18px] mb-1">Planes Iniciados por Mes</h3>
        <p className="font-sans text-[12px] text-white/40 mb-6">Personas que comenzaron un plan de lectura</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={plansByMonth}>
            <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="count" fill="#3B82F6" radius={[8, 8, 0, 0]} name="Planes iniciados" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}