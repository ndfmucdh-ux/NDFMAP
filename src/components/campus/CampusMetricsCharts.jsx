import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const chartTooltipStyle = {
  backgroundColor: "#211F1A",
  border: "1px solid rgba(209,171,92,0.3)",
  borderRadius: "12px",
  color: "#fff",
  fontSize: "12px",
};

export default function CampusMetricsCharts({ growthData, campusPoints, campusAttendance }) {
  return (
    <div className="space-y-8">
      {/* Growth Over Time */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6">
          <h3 className="font-serif font-bold text-white text-[18px] mb-1">Crecimiento de Miembros</h3>
          <p className="font-sans text-[11px] text-white/40 mb-5">Acumulado últimos 6 meses</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="gradMembers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Area type="monotone" dataKey="miembros" stroke="#6366f1" strokeWidth={2.5} fill="url(#gradMembers)" name="Miembros" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6">
          <h3 className="font-serif font-bold text-white text-[18px] mb-1">Asistencia Mensual</h3>
          <p className="font-sans text-[11px] text-white/40 mb-5">Tendencia acumulada</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="gradAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D1AB5C" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#D1AB5C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Area type="monotone" dataKey="asistencias" stroke="#D1AB5C" strokeWidth={2.5} fill="url(#gradAttendance)" name="Asistencias" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Campus Comparison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {campusPoints.length > 0 && (
          <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6">
            <h3 className="font-serif font-bold text-white text-[18px] mb-1">Puntos de Fe por Campus</h3>
            <p className="font-sans text-[11px] text-white/40 mb-5">Total acumulado por sede</p>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campusPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.35)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="points" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Puntos" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {campusAttendance.length > 0 && (
          <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6">
            <h3 className="font-serif font-bold text-white text-[18px] mb-1">Asistencia por Campus</h3>
            <p className="font-sans text-[11px] text-white/40 mb-5">Registros totales por sede</p>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campusAttendance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.35)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="asistencias" fill="#10b981" radius={[6, 6, 0, 0]} name="Asistencias" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* New Members per Month */}
      <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-6">
        <h3 className="font-serif font-bold text-white text-[18px] mb-1">Nuevos Miembros por Mes</h3>
        <p className="font-sans text-[11px] text-white/40 mb-5">Incorporaciones mensuales</p>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="nuevos" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Nuevos" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}