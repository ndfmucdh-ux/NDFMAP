import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { Shield, TrendingUp, Users, Heart, Calendar, BookOpen, Home as HomeIcon, UserCheck, Activity } from "lucide-react";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell } from "recharts";
import { base44 } from "@/api/base44Client";
import { isAdminRole } from "@/lib/roles";

const COLORS = ['#D1AB5C', '#A6801C', '#F5E0AD', '#4A4641'];

export default function AdminAnalisis({ embedded }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (isAdminRole(user)) {
      // Simulate fetching advanced metrics
      setTimeout(() => {
        setMetrics({
          retencion: [
            { month: 'Ene', retenidos: 65, perdidos: 35 },
            { month: 'Feb', retenidos: 72, perdidos: 28 },
            { month: 'Mar', retenidos: 80, perdidos: 20 },
            { month: 'Abr', retenidos: 85, perdidos: 15 }
          ],
          casasDeVida: [
            { month: 'Ene', grupos: 12, miembros: 140 },
            { month: 'Feb', grupos: 14, miembros: 165 },
            { month: 'Mar', grupos: 15, miembros: 190 },
            { month: 'Abr', grupos: 18, miembros: 230 }
          ],
          donaciones: [
            { name: 'Diezmos', value: 65 },
            { name: 'Ofrendas', value: 20 },
            { name: 'Misiones', value: 10 },
            { name: 'Proyectos', value: 5 }
          ],
          lecturaBiblica: [
            { ministerio: 'SuperKids', nivel: 45 },
            { ministerio: 'YouthVerse', nivel: 75 },
            { ministerio: 'Hijas del Rey', nivel: 85 },
            { ministerio: 'Hijos del Rey', nivel: 60 },
            { ministerio: 'Matrimonios', nivel: 80 }
          ],
          kpis: {
            tasaRetencion: "85%",
            crecimientoGrupos: "+18%",
            participacionDonaciones: "42%",
            lecturaPromedio: "69%"
          }
        });
        setLoading(false);
      }, 1000);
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
            <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  if (embedded) {
    return (
      <div className="space-y-8">
        {loading || !metrics ? (
          <div className="flex justify-center items-center h-40"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div></div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg"><UserCheck size={40} className="absolute -right-2 -bottom-2 text-white/5" /><p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Retención Nuevos</p><p className="font-serif font-black text-white text-[32px]">{metrics.kpis.tasaRetencion}</p></div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg"><HomeIcon size={40} className="absolute -right-2 -bottom-2 text-white/5" /><p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Crecimiento Grupos</p><p className="font-serif font-black text-white text-[32px]">{metrics.kpis.crecimientoGrupos}</p></div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg"><Heart size={40} className="absolute -right-2 -bottom-2 text-white/5" /><p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Participación Dadores</p><p className="font-serif font-black text-white text-[32px]">{metrics.kpis.participacionDonaciones}</p></div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg"><BookOpen size={40} className="absolute -right-2 -bottom-2 text-white/5" /><p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Lectura Promedio</p><p className="font-serif font-black text-white text-[32px]">{metrics.kpis.lecturaPromedio}</p></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Análisis Ministerial" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="admin-analisis"
          icon={TrendingUp}
          defaultTag="ESTADÍSTICAS"
          defaultTitle="Análisis Ministerial"
          defaultSubtitle="Métricas avanzadas de crecimiento, asistencia y donaciones."
          defaultImage="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=80"
        />
      </div>
      <div className="px-6 max-w-[1200px] mx-auto mt-10">

        {loading || !metrics ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-8 mb-16">
            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg">
                <UserCheck size={40} className="absolute -right-2 -bottom-2 text-white/5" />
                <p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Retención Nuevos</p>
                <p className="font-serif font-black text-white text-[32px]">{metrics.kpis.tasaRetencion}</p>
              </div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg">
                <HomeIcon size={40} className="absolute -right-2 -bottom-2 text-white/5" />
                <p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Crecimiento Grupos</p>
                <p className="font-serif font-black text-white text-[32px]">{metrics.kpis.crecimientoGrupos}</p>
              </div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg">
                <Heart size={40} className="absolute -right-2 -bottom-2 text-white/5" />
                <p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Participación Dadores</p>
                <p className="font-serif font-black text-white text-[32px]">{metrics.kpis.participacionDonaciones}</p>
              </div>
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-2xl p-6 relative overflow-hidden shadow-lg">
                <BookOpen size={40} className="absolute -right-2 -bottom-2 text-white/5" />
                <p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-2">Lectura Promedio</p>
                <p className="font-serif font-black text-white text-[32px]">{metrics.kpis.lecturaPromedio}</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Tasa de Retencion */}
              <div className="bg-ndfm-surface border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
                  <UserCheck size={18} className="text-ndfm-gold"/> Tasa de Retención de Nuevos Asistentes
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={metrics.retencion}>
                      <defs>
                        <linearGradient id="colorRetenidos" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D1AB5C" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#D1AB5C" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{backgroundColor: '#211F1A', borderColor: 'rgba(209,171,92,0.3)', borderRadius: '12px'}} />
                      <Area type="monotone" dataKey="retenidos" stroke="#D1AB5C" fillOpacity={1} fill="url(#colorRetenidos)" strokeWidth={3} name="Retenidos (%)" />
                      <Area type="monotone" dataKey="perdidos" stroke="#706B61" fillOpacity={0.1} fill="#706B61" strokeWidth={2} strokeDasharray="5 5" name="Perdidos (%)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Crecimiento Grupos */}
              <div className="bg-ndfm-surface border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
                  <HomeIcon size={18} className="text-ndfm-gold"/> Crecimiento Grupos (Casas de Vida)
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={metrics.casasDeVida}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="left" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{backgroundColor: '#211F1A', borderColor: 'rgba(209,171,92,0.3)', borderRadius: '12px'}} />
                      <Line yAxisId="left" type="monotone" dataKey="miembros" name="Miembros" stroke="#D1AB5C" strokeWidth={3} dot={{r: 4, fill: '#D1AB5C'}} />
                      <Line yAxisId="right" type="monotone" dataKey="grupos" name="Grupos" stroke="#706B61" strokeWidth={3} dot={{r: 4, fill: '#706B61'}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Lectura Biblica */}
              <div className="bg-ndfm-surface border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
                  <BookOpen size={18} className="text-ndfm-gold"/> Niveles de Lectura Bíblica
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.lecturaBiblica} layout="vertical" margin={{ left: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                      <YAxis type="category" dataKey="ministerio" stroke="rgba(255,255,255,0.7)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#211F1A', borderColor: 'rgba(209,171,92,0.3)', borderRadius: '12px'}} formatter={(v) => `${v}%`} />
                      <Bar dataKey="nivel" name="Nivel Promedio" fill="#D1AB5C" radius={[0,4,4,0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Donaciones Participacion */}
              <div className="bg-ndfm-surface border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2">
                  <Heart size={18} className="text-ndfm-gold"/> Participación en Donaciones
                </h3>
                <div className="h-[300px] w-full flex flex-col items-center justify-center">
                  <ResponsiveContainer width="100%" height="85%">
                    <PieChart>
                      <Pie
                        data={metrics.donaciones}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {metrics.donaciones.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{backgroundColor: '#211F1A', borderColor: 'rgba(209,171,92,0.3)', borderRadius: '12px'}} formatter={(v) => `${v}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-4 mt-2">
                    {metrics.donaciones.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-2 text-[12px] font-sans text-white/70">
                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                        {d.name} ({d.value}%)
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}