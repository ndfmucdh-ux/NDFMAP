import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { TrendingUp, TrendingDown, DollarSign, Users, Calendar, BarChart3, Loader2, ChevronDown, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Area, AreaChart } from "recharts";

const COLORS = ["#D1AB5C", "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#6366F1"];

export default function DonacionesAnalytics() {
  const [donaciones, setDonaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("12m");

  useEffect(() => {
    base44.entities.Donacion.list("-date", 500)
      .then(setDonaciones)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const analytics = useMemo(() => {
    if (donaciones.length === 0) return null;

    const now = new Date();
    const rangeMonths = timeRange === "3m" ? 3 : timeRange === "6m" ? 6 : 12;
    const cutoff = new Date(now.getFullYear(), now.getMonth() - rangeMonths, 1);
    const filtered = donaciones.filter(d => d.status === "completada" && new Date(d.date) >= cutoff);

    // Monthly breakdown
    const monthlyMap = {};
    filtered.forEach(d => {
      const date = new Date(d.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyMap[key]) monthlyMap[key] = { month: key, total: 0, count: 0, donors: new Set() };
      monthlyMap[key].total += d.amount || 0;
      monthlyMap[key].count += 1;
      if (d.user_email) monthlyMap[key].donors.add(d.user_email);
    });

    const monthlyData = Object.values(monthlyMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(m => ({
        ...m,
        donors: m.donors.size,
        label: new Date(m.month + "-01").toLocaleDateString("es-US", { month: "short", year: "2-digit" }),
        avg: m.count > 0 ? Math.round(m.total / m.count) : 0,
      }));

    // By project/category
    const byProject = {};
    filtered.forEach(d => {
      const key = d.project_name || "Ofrenda General";
      if (!byProject[key]) byProject[key] = { name: key, total: 0, count: 0 };
      byProject[key].total += d.amount || 0;
      byProject[key].count += 1;
    });
    const projectData = Object.values(byProject).sort((a, b) => b.total - a.total);

    // Trends
    const thisMonth = monthlyData[monthlyData.length - 1];
    const lastMonth = monthlyData[monthlyData.length - 2];
    const monthChange = lastMonth && thisMonth ? ((thisMonth.total - lastMonth.total) / (lastMonth.total || 1)) * 100 : 0;
    const donorChange = lastMonth && thisMonth ? ((thisMonth.donors - lastMonth.donors) / (lastMonth.donors || 1)) * 100 : 0;

    // Top donors
    const donorMap = {};
    filtered.forEach(d => {
      const key = d.user_email || "anónimo";
      const donorName = typeof d.user_name === "string" && d.user_name.trim() ? d.user_name.trim() : "Anónimo";
      if (!donorMap[key]) donorMap[key] = { email: key, name: donorName, total: 0, count: 0 };
      donorMap[key].total += d.amount || 0;
      donorMap[key].count += 1;
    });
    const topDonors = Object.values(donorMap).sort((a, b) => b.total - a.total).slice(0, 8);

    const totalAmount = filtered.reduce((s, d) => s + (d.amount || 0), 0);
    const uniqueDonors = new Set(filtered.map(d => d.user_email).filter(Boolean)).size;
    const avgDonation = filtered.length > 0 ? totalAmount / filtered.length : 0;

    return { monthlyData, projectData, topDonors, totalAmount, uniqueDonors, avgDonation, monthChange, donorChange, count: filtered.length };
  }, [donaciones, timeRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 size={24} className="text-ndfm-gold animate-spin" />
      </div>
    );
  }

  if (!analytics || analytics.count === 0) {
    return (
      <div className="bg-ndfm-surface border border-white/8 rounded-3xl p-10 text-center">
        <DollarSign size={48} className="text-white/15 mx-auto mb-4" />
        <h3 className="font-serif font-bold text-white text-[20px] mb-2">Sin Datos de Donaciones</h3>
        <p className="font-sans text-[13px] text-white/40">Aún no hay donaciones registradas para analizar.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Toggle */}
      <div className="flex items-center justify-between">
        <h3 className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-[2px]">Analíticas de Donaciones</h3>
        <div className="flex gap-1">
          {[{ val: "3m", label: "3M" }, { val: "6m", label: "6M" }, { val: "12m", label: "12M" }].map(r => (
            <button key={r.val} onClick={() => setTimeRange(r.val)}
              className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold transition-all ${timeRange === r.val ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/40 hover:bg-white/10"}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Total Recibido" value={`$${analytics.totalAmount.toLocaleString()}`} icon={DollarSign} change={analytics.monthChange} />
        <KpiCard label="Donantes Únicos" value={analytics.uniqueDonors} icon={Users} change={analytics.donorChange} />
        <KpiCard label="Donación Promedio" value={`$${analytics.avgDonation.toFixed(0)}`} icon={BarChart3} />
        <KpiCard label="Total Transacciones" value={analytics.count} icon={Calendar} />
      </div>

      {/* Monthly Trend Chart */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
        <h4 className="font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-4">Tendencia Mensual</h4>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.monthlyData}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D1AB5C" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#D1AB5C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1714', border: '1px solid rgba(209,171,92,0.3)', borderRadius: 12, fontSize: 12, color: '#fff' }}
                formatter={(v) => [`$${v.toLocaleString()}`, "Total"]} />
              <Area type="monotone" dataKey="total" stroke="#D1AB5C" strokeWidth={2} fill="url(#goldGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* By Project Pie */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <h4 className="font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-4">Distribución por Categoría</h4>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics.projectData} dataKey="total" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={40}
                  label={({ name, percent }) => `${name.slice(0, 12)} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}>
                  {analytics.projectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1A1714', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 11, color: '#fff' }}
                  formatter={(v) => [`$${v.toLocaleString()}`]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {analytics.projectData.slice(0, 5).map((p, i) => (
              <span key={p.name} className="flex items-center gap-1.5 font-sans text-[9px] text-white/40">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {p.name}
              </span>
            ))}
          </div>
        </div>

        {/* Donors per Month */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <h4 className="font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-4">Donantes por Mes</h4>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1A1714', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 11, color: '#fff' }} />
                <Bar dataKey="donors" name="Donantes" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="count" name="Transacciones" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Donors */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
        <h4 className="font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-4">Top Sembradores</h4>
        <div className="space-y-2">
          {analytics.topDonors.map((d, i) => (
            <div key={d.email} className="flex items-center gap-3 p-2.5 bg-white/3 rounded-xl">
              <span className="font-sans text-[11px] font-bold text-white/20 w-5 text-center">{i + 1}</span>
              <div className="w-8 h-8 rounded-full bg-ndfm-gold/15 border border-ndfm-gold/20 flex items-center justify-center shrink-0">
                <span className="font-sans font-bold text-ndfm-gold text-[11px]">{d.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[12px] font-bold text-white truncate">{d.name}</p>
                <p className="font-sans text-[9px] text-white/30">{d.count} donaciones</p>
              </div>
              <span className="font-sans text-[13px] font-bold text-ndfm-gold">${d.total.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, change }) {
  const isPositive = change > 0;
  return (
    <div className="bg-ndfm-surface border border-white/8 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <Icon size={16} className="text-ndfm-gold/60" />
        {change !== undefined && (
          <span className={`flex items-center gap-0.5 font-sans text-[10px] font-bold ${isPositive ? "text-green-400" : "text-red-400"}`}>
            {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {Math.abs(change).toFixed(0)}%
          </span>
        )}
      </div>
      <p className="font-sans text-[10px] text-white/30 uppercase tracking-wider">{label}</p>
      <p className="font-sans font-black text-white text-[20px] mt-0.5">{value}</p>
    </div>
  );
}