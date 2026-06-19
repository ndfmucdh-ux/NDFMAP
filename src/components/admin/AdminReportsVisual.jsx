import { useState, useEffect } from "react";
import { RefreshCw, TrendingUp, Users, FileText, ClipboardList, Heart, MessageSquare, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, AreaChart, Area } from "recharts";
import { toast } from "sonner";

const COLORS = ["#D1AB5C", "#6C9EFF", "#FF6B6B", "#4ECDC4", "#A78BFA", "#F97316", "#22D3EE", "#EC4899"];
const tooltipStyle = { background: "#211F1A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: 12 };

export default function AdminReportsVisual() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
    const [forms, formResps, encuestas, encResp, testimonios, users, asistencia, eventos] = await Promise.all([
      base44.entities.Formulario.list("-created_date", 200),
      base44.entities.FormularioRespuesta.list("-created_date", 500),
      base44.entities.Encuesta.list("-created_date", 100),
      base44.entities.RespuestaEncuesta.list("-created_date", 500),
      base44.entities.Testimonio.list("-created_date", 300),
      base44.entities.User.list("-created_date", 1000),
      base44.entities.Asistencia.list("-created_date", 500),
      base44.entities.Evento.list("-created_date", 100),
    ]);

    // Forms by category
    const formsByCat = {};
    forms.forEach(f => { formsByCat[f.category] = (formsByCat[f.category] || 0) + 1; });
    const formsByCatData = Object.entries(formsByCat).map(([name, value]) => ({ name, value }));

    // Form responses over time (last 30 days)
    const now = new Date();
    const days30 = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      const fCount = formResps.filter(r => r.created_date?.startsWith(key)).length;
      const eCount = encResp.filter(r => r.created_date?.startsWith(key)).length;
      days30.push({ date: label, Formularios: fCount, Encuestas: eCount });
    }

    // Response status distribution
    const statusDist = {};
    formResps.forEach(r => { statusDist[r.status || "recibida"] = (statusDist[r.status || "recibida"] || 0) + 1; });
    const statusData = Object.entries(statusDist).map(([name, value]) => ({ name, value }));

    // Encuestas participation
    const encPart = encuestas.map(e => ({ name: e.title?.substring(0, 20) || "Sin título", responses: e.responses_count || 0 })).sort((a, b) => b.responses - a.responses).slice(0, 8);

    // User growth by month
    const usersByMonth = {};
    users.forEach(u => {
      if (u.created_date) {
        const m = u.created_date.substring(0, 7);
        usersByMonth[m] = (usersByMonth[m] || 0) + 1;
      }
    });
    const userGrowth = Object.entries(usersByMonth).sort().slice(-6).map(([m, c]) => ({ month: m.substring(5), users: c }));

    // Testimonios status
    const aprobados = testimonios.filter(t => t.aprobado).length;
    const pendientes = testimonios.length - aprobados;

    setData({
      totals: { forms: forms.length, formResps: formResps.length, encuestas: encuestas.length, encResp: encResp.length, testimonios: testimonios.length, users: users.length, asistencia: asistencia.length, eventos: eventos.length },
      formsByCatData, days30, statusData, encPart, userGrowth,
      testimoniosPie: [{ name: "Aprobados", value: aprobados }, { name: "Pendientes", value: pendientes }]
    });
    } catch (error) {
      toast.error("No se pudieron cargar los reportes visuales.");
      setData(null);
    }
    setLoading(false);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>;
  if (!data) return null;

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-4">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md`}>
          <Icon size={18} className="text-white" />
        </div>
        <div>
          <p className="font-serif font-black text-white text-[22px]">{value.toLocaleString()}</p>
          <p className="font-sans text-[10px] text-white/40">{label}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-bold text-white text-[20px]">Reportes Visuales</h2>
        <button onClick={loadAll} className="flex items-center gap-2 font-sans text-[11px] font-bold text-white/40 hover:text-ndfm-gold transition-colors">
          <RefreshCw size={14} /> Actualizar
        </button>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={Users} label="Usuarios" value={data.totals.users} color="from-blue-500 to-indigo-600" />
        <StatCard icon={FileText} label="Formularios" value={data.totals.formResps} color="from-emerald-500 to-teal-600" />
        <StatCard icon={ClipboardList} label="Encuestas" value={data.totals.encResp} color="from-amber-500 to-orange-600" />
        <StatCard icon={Heart} label="Testimonios" value={data.totals.testimonios} color="from-pink-500 to-rose-600" />
      </div>

      {/* Activity Over Time */}
      <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
        <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-4 flex items-center gap-2"><TrendingUp size={14} /> Actividad Últimos 30 Días</h3>
        <div className="h-[240px]">
          <ResponsiveContainer>
            <AreaChart data={data.days30}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="Formularios" stroke="#4ECDC4" fill="#4ECDC4" fillOpacity={0.15} strokeWidth={2} />
              <Area type="monotone" dataKey="Encuestas" stroke="#D1AB5C" fill="#D1AB5C" fillOpacity={0.15} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Forms by Category */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-4">Formularios por Categoría</h3>
          <div className="h-[200px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data.formsByCatData} dataKey="value" cx="50%" cy="50%" outerRadius={75} innerRadius={40} label={({ name, value }) => `${name}: ${value}`}>
                  {data.formsByCatData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Response Status */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-4">Estado de Respuestas</h3>
          <div className="h-[200px]">
            <ResponsiveContainer>
              <BarChart data={data.statusData}>
                <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {data.statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Encuestas Participation */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-4">Participación en Encuestas</h3>
          <div className="h-[200px]">
            <ResponsiveContainer>
              <BarChart data={data.encPart} layout="vertical">
                <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} width={120} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="responses" fill="#D1AB5C" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Growth */}
        <div className="bg-ndfm-surface border border-white/8 rounded-2xl p-5">
          <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-4">Crecimiento de Usuarios</h3>
          <div className="h-[200px]">
            <ResponsiveContainer>
              <LineChart data={data.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="users" stroke="#6C9EFF" strokeWidth={2} dot={{ r: 4, fill: "#6C9EFF" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}