import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Users, Calendar, DollarSign, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function CasaMetrics({ casa }) {
  const [members, setMembers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [finances, setFinances] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.CasaMiembro.filter({ casa_id: casa.id }, "name", 200),
      base44.entities.CasaClase.filter({ casa_id: casa.id }, "-date", 100),
      base44.entities.CasaAsistencia.filter({ casa_id: casa.id }, "-date", 500),
      base44.entities.CasaFinanciero.filter({ casa_id: casa.id }, "-date", 200),
      base44.entities.CasaIncidente.filter({ casa_id: casa.id }, "-date", 100),
    ]).then(([m, c, a, f, i]) => {
      setMembers(m);
      setClasses(c);
      setAttendance(a);
      setFinances(f);
      setIncidents(i);
      setLoading(false);
    });
  }, [casa.id]);

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>;

  const activeMembers = members.filter(m => m.status === "activo").length;
  const completedClasses = classes.filter(c => c.status === "completada").length;
  const totalIncome = finances.filter(f => f.type !== "gasto").reduce((s, f) => s + (f.amount || 0), 0);
  const totalExpenses = finances.filter(f => f.type === "gasto").reduce((s, f) => s + (f.amount || 0), 0);
  const openIncidents = incidents.filter(i => i.status !== "cerrado").length;
  const avgAttendance = completedClasses > 0 ? Math.round(attendance.filter(a => a.present).length / completedClasses) : 0;

  // Attendance by class chart
  const attendanceByClass = classes.filter(c => c.status === "completada").slice(0, 8).map(c => {
    const present = attendance.filter(a => a.clase_id === c.id && a.present).length;
    return { name: c.title?.substring(0, 12), asistencia: present };
  }).reverse();

  // Finance by type
  const financeByType = ["ofrenda", "diezmo", "donacion", "gasto"].map(t => ({
    name: { ofrenda: "Ofrendas", diezmo: "Diezmos", donacion: "Donaciones", gasto: "Gastos" }[t],
    value: finances.filter(f => f.type === t).reduce((s, f) => s + (f.amount || 0), 0),
  })).filter(f => f.value > 0);

  const COLORS = ["#D1AB5C", "#22c55e", "#3b82f6", "#ef4444"];

  const stats = [
    { icon: Users, label: "Miembros Activos", value: activeMembers, color: "text-ndfm-gold" },
    { icon: Calendar, label: "Clases Completadas", value: completedClasses, color: "text-blue-400" },
    { icon: CheckCircle, label: "Asistencia Promedio", value: avgAttendance, color: "text-green-400" },
    { icon: DollarSign, label: "Balance", value: `$${(totalIncome - totalExpenses).toFixed(0)}`, color: "text-ndfm-gold" },
    { icon: TrendingUp, label: "Ingresos Total", value: `$${totalIncome.toFixed(0)}`, color: "text-green-400" },
    { icon: AlertTriangle, label: "Incidentes Abiertos", value: openIncidents, color: openIncidents > 0 ? "text-red-400" : "text-green-400" },
  ];

  return (
    <div>
      <h3 className="font-serif font-bold text-white text-[18px] mb-4">Métricas del Grupo</h3>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {stats.map((s, i) => (
          <div key={i} className="bg-ndfm-surface border border-white/8 rounded-xl p-4 text-center">
            <s.icon size={18} className={`${s.color} mx-auto mb-1.5`} />
            <p className="font-serif font-bold text-white text-[22px]">{s.value}</p>
            <p className="font-sans text-[9px] text-white/40 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {attendanceByClass.length > 0 && (
          <div className="bg-ndfm-surface border border-white/8 rounded-xl p-4">
            <h4 className="font-sans font-bold text-white/60 text-[12px] uppercase tracking-wider mb-3">Asistencia por Clase</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={attendanceByClass}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: "rgba(255,255,255,0.3)" }} />
                <YAxis tick={{ fontSize: 9, fill: "rgba(255,255,255,0.3)" }} />
                <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(209,171,92,0.3)", borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="asistencia" fill="#D1AB5C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {financeByType.length > 0 && (
          <div className="bg-ndfm-surface border border-white/8 rounded-xl p-4">
            <h4 className="font-sans font-bold text-white/60 text-[12px] uppercase tracking-wider mb-3">Finanzas por Tipo</h4>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={financeByType} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: $${value}`}>
                  {financeByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#211F1A", border: "1px solid rgba(209,171,92,0.3)", borderRadius: 8, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}