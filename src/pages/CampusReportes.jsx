import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { useAuth } from "@/lib/AuthContext";
import { useTenant } from "@/context/TenantContext";
import { base44 } from "@/api/base44Client";
import { Shield, Building2, Users, Flame, CalendarCheck, TrendingUp, Trophy } from "lucide-react";
import CampusMetricsCharts from "../components/campus/CampusMetricsCharts";
import CampusSelectorBar from "../components/campus/CampusSelectorBar";

const MASTER_EMAILS = ["pastords@me.com", "endofchaos77@gmail.com"];

export default function CampusReportes() {
  const { user } = useAuth();
  const { campuses, currentCampus, isMasterAdmin } = useTenant();
  const isAllowed = ['master_admin', 'admin'].includes(user?.role) || MASTER_EMAILS.includes(user?.email);
  const [selectedCampusId, setSelectedCampusId] = useState("all");
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAllowed) { setLoading(false); return; }
    loadMetrics();
  }, [user, selectedCampusId]);

  const loadMetrics = async () => {
    setLoading(true);
    const [allUsers, attendance, prayers, casas] = await Promise.all([
      base44.entities.User.list("-created_date", 1000),
      base44.entities.Asistencia.list("-date", 2000),
      base44.entities.PeticionOracion.list("-created_date", 500),
      base44.entities.CasaDeVida.list("-created_date", 300),
    ]);

    const filterByCampus = (items, field = "campus_id") => {
      if (selectedCampusId === "all") return items;
      return items.filter(i => i[field] === selectedCampusId);
    };

    const filteredUsers = selectedCampusId === "all" ? allUsers : allUsers.filter(u => u.campus_id === selectedCampusId);
    const filteredAttendance = filterByCampus(attendance);
    const filteredPrayers = filterByCampus(prayers);
    const filteredCasas = filterByCampus(casas);

    // Monthly growth data (last 6 months)
    const months = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return { label: d.toLocaleString("es-ES", { month: "short" }), month: d.getMonth(), year: d.getFullYear() };
    });

    let cumMembers = 0;
    let cumAttendance = 0;
    const growthData = months.map(m => {
      const newMembers = filteredUsers.filter(u => {
        const d = new Date(u.created_date);
        return d.getMonth() === m.month && d.getFullYear() === m.year;
      }).length;
      const monthAttendance = filteredAttendance.filter(a => {
        const d = new Date(a.date || a.created_date);
        return d.getMonth() === m.month && d.getFullYear() === m.year;
      }).length;
      cumMembers += newMembers;
      cumAttendance += monthAttendance;
      return { month: m.label, miembros: cumMembers, asistencias: cumAttendance, nuevos: newMembers };
    });

    // Faith points per campus
    const campusPoints = campuses.map(c => {
      const campusUsers = allUsers.filter(u => u.campus_id === c.id);
      const totalPoints = campusUsers.reduce((sum, u) => sum + (u.points || u.faith_points || 0), 0);
      return { name: c.name?.substring(0, 12) || "Sin nombre", points: totalPoints, members: campusUsers.length };
    }).filter(c => c.members > 0);

    // Attendance by campus
    const campusAttendance = campuses.map(c => {
      const count = attendance.filter(a => a.campus_id === c.id).length;
      return { name: c.name?.substring(0, 12) || "Sin nombre", asistencias: count };
    }).filter(c => c.asistencias > 0);

    setMetrics({
      totalUsers: filteredUsers.length,
      totalAttendance: filteredAttendance.length,
      totalPrayers: filteredPrayers.length,
      totalCasas: filteredCasas.length,
      totalFaithPoints: filteredUsers.reduce((s, u) => s + (u.points || u.faith_points || 0), 0),
      growthData,
      campusPoints,
      campusAttendance,
    });
    setLoading(false);
  };

  if (!isAllowed) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center">
          <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
          <BackButton />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Reportes Campus" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-25 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1714]/80 to-ndfm-dark" />
        </div>
        <div className="relative z-10 max-w-[680px] mx-auto">
          <div className="hidden lg:block mb-4"><BackButton /></div>
          <span className="inline-flex items-center gap-2 bg-ndfm-gold/20 border border-ndfm-gold/30 text-ndfm-gold font-sans text-[10px] font-bold tracking-[3px] uppercase px-5 py-1.5 rounded-full mb-4">
            <Building2 size={14} /> REPORTES MULTI-CAMPUS
          </span>
          <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(28px,6vw,56px)", lineHeight: 1 }}>
            Métricas por Campus
          </h1>
          <div className="w-10 h-1 bg-ndfm-gold mx-auto mb-4 rounded-full" />
          <p className="font-serif text-white/60 text-[16px]">Crecimiento, puntos de fe y asistencia por sede.</p>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-8 space-y-8 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-16">
        {/* Campus Selector */}
        <CampusSelectorBar
          campuses={campuses}
          selectedId={selectedCampusId}
          onSelect={setSelectedCampusId}
          isMasterAdmin={isMasterAdmin}
        />

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : metrics && (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: "Miembros", value: metrics.totalUsers, icon: Users, color: "from-blue-500/20 to-indigo-500/10 border-blue-500/25 text-blue-300" },
                { label: "Asistencias", value: metrics.totalAttendance, icon: CalendarCheck, color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/25 text-emerald-300" },
                { label: "Puntos de Fe", value: metrics.totalFaithPoints, icon: Flame, color: "from-amber-500/20 to-orange-500/10 border-amber-500/25 text-amber-300" },
                { label: "Peticiones", value: metrics.totalPrayers, icon: TrendingUp, color: "from-purple-500/20 to-fuchsia-500/10 border-purple-500/25 text-purple-300" },
                { label: "Casas de Vida", value: metrics.totalCasas, icon: Trophy, color: "from-ndfm-gold/20 to-amber-600/10 border-ndfm-gold/25 text-ndfm-gold" },
              ].map(k => (
                <div key={k.label} className={`bg-gradient-to-br ${k.color} border rounded-2xl p-5 text-center`}>
                  <k.icon size={24} className="mx-auto mb-2 opacity-80" />
                  <p className="font-serif font-black text-white text-[28px] leading-none">{k.value.toLocaleString()}</p>
                  <p className="font-sans text-[10px] font-bold text-white/50 uppercase tracking-wider mt-1">{k.label}</p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <CampusMetricsCharts
              growthData={metrics.growthData}
              campusPoints={metrics.campusPoints}
              campusAttendance={metrics.campusAttendance}
            />
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}