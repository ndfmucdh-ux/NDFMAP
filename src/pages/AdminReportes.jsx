import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Users, CalendarCheck, Heart, Shield, BarChart3, ArrowUpRight, Download } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

export default function AdminReportes() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ users: 0, asistencia: 0, peticiones: 0, voluntarios: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [groupData, setGroupData] = useState([]);
  const [growthData, setGrowthData] = useState([]);
  
  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const res = await base44.functions.invoke("exportAdminReport", {});
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte_global_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch(e) {
      toast.error("Error al exportar reporte PDF");
    }
    setExporting(false);
  };

  useEffect(() => {
    if (isAdminRole(user)) {
      Promise.all([
        base44.entities.User.list("-created_date", 1000),
        base44.entities.Asistencia.list("-created_date", 1000),
        base44.entities.PeticionOracion.list("-created_date", 500),
        base44.entities.TurnoVoluntario.list("-created_date", 500),
        base44.entities.CasaDeVida.list("-created_date", 200)
      ]).then(([users, asistencia, peticiones, voluntarios, casas]) => {
        setStats({
          users: users.length,
          asistencia: asistencia.length,
          peticiones: peticiones.length,
          voluntarios: voluntarios.length
        });
        
        // Build real group data
        const gData = casas.map(c => ({
          name: c.name,
          part: c.members_count || 0
        }));
        setGroupData(gData);

        // Build real growth data grouped by month
        const last6Months = Array.from({length: 6}).map((_, i) => {
          const d = new Date();
          d.setMonth(d.getMonth() - (5 - i));
          return {
            month: d.toLocaleString('es-ES', { month: 'short' }),
            year: d.getFullYear(),
            mIdx: d.getMonth()
          };
        });

        const mappedGrowthData = last6Months.map(m => {
          const asistenciasCount = asistencia.filter(a => {
            const d = new Date(a.date || a.created_date);
            return d.getMonth() === m.mIdx && d.getFullYear() === m.year;
          }).length;
          
          const miembrosCount = users.filter(u => {
            const d = new Date(u.created_date);
            return d.getMonth() === m.mIdx && d.getFullYear() === m.year;
          }).length;

          return { month: m.month, miembros: miembrosCount, asistencias: asistenciasCount };
        });

        // Make it cumulative
        let cM = 0, cA = 0;
        const cumulativeGData = mappedGrowthData.map(d => {
          cM += d.miembros;
          cA += d.asistencias;
          return { month: d.month, miembros: cM, asistencias: cA };
        });

        setGrowthData(cumulativeGData);

        setLoading(false);
      }).catch((e) => {
        console.error(e);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || !isAdminRole(user)) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Esta página es exclusiva para administradores del sistema.</p>
            <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">ADMINISTRACIÓN</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Reportes Globales</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Métricas y estadísticas de crecimiento e impacto espiritual.</p>
          </div>
        </div>
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto min-h-[400px]">
        <div className="flex justify-end mb-6">
          <button 
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center gap-2 bg-white/10 hover:bg-ndfm-gold hover:text-ndfm-dark text-white font-sans font-bold text-[13px] px-6 py-3 rounded-full transition-colors border border-white/10 hover:border-ndfm-gold disabled:opacity-50"
          >
            {exporting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Download size={16} />}
            {exporting ? "Generando PDF..." : "Exportar Reporte a PDF"}
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-ndfm-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <a href="/admin/pastoral" className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center hover:-translate-y-1 transition-transform shadow-lg block hover:border-ndfm-gold/60 cursor-pointer group">
                <Users size={32} className="text-ndfm-gold mb-4 mx-auto group-hover:scale-110 transition-transform" />
                <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2 text-center">Total Miembros</p>
                <div className="flex items-center gap-2">
                  <p className="font-serif font-black text-white text-[36px] leading-none text-center">{stats.users}</p>
                  <span className="text-[11px] font-sans font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full flex items-center"><ArrowUpRight size={12}/> 12%</span>
                </div>
              </a>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center shadow-lg">
                <CalendarCheck size={32} className="text-ndfm-gold mb-4" />
                <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2">Asistencias Totales</p>
                <p className="font-serif font-black text-white text-[36px] leading-none">{stats.asistencia}</p>
              </div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center shadow-lg">
                <Heart size={32} className="text-ndfm-gold mb-4" />
                <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2">Peticiones</p>
                <p className="font-serif font-black text-white text-[36px] leading-none">{stats.peticiones}</p>
              </div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] p-6 rounded-2xl flex flex-col items-center text-center shadow-lg">
                <BarChart3 size={32} className="text-ndfm-gold mb-4" />
                <p className="font-sans text-[12px] text-white/60 font-bold uppercase tracking-wider mb-2">Turnos Voluntariado</p>
                <p className="font-serif font-black text-white text-[36px] leading-none">{stats.voluntarios}</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Line Chart */}
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8">
                <h3 className="font-serif font-bold text-white text-[20px] mb-6">Crecimiento de Asistencia (Últimos 6 meses)</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={growthData}>
                      <defs>
                        <linearGradient id="colorAsistencia" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D1AB5C" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#D1AB5C" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#211F1A', border: '1px solid rgba(209,171,92,0.3)', borderRadius: '12px', color: '#fff' }} />
                      <Area type="monotone" dataKey="asistencias" stroke="#D1AB5C" strokeWidth={3} fillOpacity={1} fill="url(#colorAsistencia)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl p-8">
                <h3 className="font-serif font-bold text-white text-[20px] mb-6">Participación en Casas de Vida</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={groupData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#211F1A', border: '1px solid rgba(209,171,92,0.3)', borderRadius: '12px', color: '#fff' }} />
                      <Bar dataKey="part" fill="#D1AB5C" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}