import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Shield, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminStatsGrid from "../components/admin/AdminStatsGrid";
import AdminQuickActions from "../components/admin/AdminQuickActions";
import RecentActivityFeed from "../components/admin/RecentActivityFeed";
import UserManagement from "../components/admin/UserManagement";
import ModerationPanel from "../components/admin/ModerationPanel";
import BadgeManager from "../components/admin/BadgeManager";
import LeaderHealthDashboard from "../components/admin/LeaderHealthDashboard";

export default function AdminCentro() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileTab, setMobileTab] = useState("dashboard");

  // Parse tab from URL
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab") || "dashboard";

  const loadData = async () => {
    try {
      const results = await Promise.allSettled([
        base44.entities.User.list(),
        base44.entities.Asistencia.list("-created_date", 500),
        base44.entities.PeticionOracion.list("-created_date", 200),
        base44.entities.TurnoVoluntario.list("-created_date", 200),
        base44.entities.CasaDeVida.list(),
        base44.entities.Testimonio.list(),
        base44.entities.Devocional.list(),
        base44.entities.UserBadge.list("-created_date", 500),
      ]);
      const vals = results.map(r => r.status === 'fulfilled' ? r.value : []);
      setUsers(vals[0]);
      setStats({
        users: vals[0].length,
        asistencia: vals[1].length,
        peticiones: vals[2].length,
        voluntarios: vals[3].length,
        casas: vals[4].length,
        testimonios: vals[5].length,
        devocionales: vals[6].length,
        badges: vals[7].length,
      });
    } catch(e) {
      console.error('Error loading admin data:', e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user?.role === "admin") loadData();
    else setLoading(false);
  }, [user]);

  if (!user || user.role !== "admin") {
    return (
      <div className="bg-ndfm-dark min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
          <p className="font-serif text-white/60 text-[16px] mb-8">Exclusivo para administradores.</p>
          <button onClick={() => navigate("/")} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full">Volver al Inicio</button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    const activeTab = tab || mobileTab;
    
    switch (activeTab) {
      case "usuarios":
        return <UserManagement users={users} onRefresh={loadData} />;
      case "moderacion":
        return <ModerationPanel />;
      case "badges":
        return <BadgeManager />;
      case "mentoria":
        return <LeaderHealthDashboard />;
      default:
        return (
          <div className="space-y-8">
            <AdminStatsGrid stats={stats} />
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <AdminQuickActions />
              </div>
              <RecentActivityFeed />
            </div>
          </div>
        );
    }
  };

  const TAB_LABELS = { dashboard: "Dashboard", usuarios: "Usuarios", moderacion: "Moderación", badges: "Badges", mentoria: "Mentoría" };

  return (
    <div className="bg-ndfm-dark min-h-screen flex">
      <AdminSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="lg:hidden p-2 text-white/70 hover:text-white">
              <Menu size={20} />
            </button>
            <div>
              <h1 className="font-serif font-black text-white text-[20px] lg:text-[24px]">Centro de Comando</h1>
              <p className="font-sans text-[11px] text-white/40">Bienvenido, {user.full_name || "Admin"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/40 flex items-center justify-center overflow-hidden">
              {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <Shield size={14} className="text-ndfm-gold" />}
            </div>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden flex gap-1 px-4 pt-4 pb-2 overflow-x-auto">
          {Object.entries(TAB_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => { 
                if (key === "dashboard") navigate("/admin/centro");
                else navigate(`/admin/centro?tab=${key}`);
              }}
              className={`font-sans text-[11px] font-bold px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                (tab || "dashboard") === key ? "bg-ndfm-gold text-ndfm-dark" : "text-white/50 bg-white/5"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 lg:p-8">
          {/* Page title for sub-tabs */}
          {tab && tab !== "dashboard" && (
            <div className="mb-6">
              <h2 className="font-serif font-bold text-white text-[22px]">{TAB_LABELS[tab] || "Dashboard"}</h2>
              <div className="w-8 h-0.5 bg-ndfm-gold mt-2" />
            </div>
          )}
          
          {loading ? (
            <div className="flex justify-center items-center h-60">
              <div className="w-10 h-10 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" />
            </div>
          ) : renderContent()}
        </div>
      </main>

      {/* Mobile sidebar overlay */}
      {!sidebarCollapsed && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarCollapsed(true)} />
          <div className="absolute left-0 top-0 bottom-0 w-[240px] bg-ndfm-deeper border-r border-white/10 overflow-y-auto" style={{ paddingTop: "env(safe-area-inset-top)" }}>
            <AdminSidebar collapsed={false} onToggle={() => setSidebarCollapsed(true)} />
          </div>
        </div>
      )}
    </div>
  );
}