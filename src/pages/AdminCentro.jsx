import { useState, useEffect, lazy, Suspense } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Shield, LayoutDashboard, Users, ShieldCheck, Award, Heart, ArrowLeft, Home, Send, ClipboardList, FileText, BarChart3, Mic, Flame, Calendar, MessageSquare, Zap, Sparkles, Mail, Building2, Wand2, FileSpreadsheet } from "lucide-react";
import GoogleDocsPanel from "../components/admin/GoogleDocsPanel";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminStatsGrid from "../components/admin/AdminStatsGrid";
import AdminQuickActions from "../components/admin/AdminQuickActions";
import RecentActivityFeed from "../components/admin/RecentActivityFeed";
import UserManagement from "../components/admin/UserManagement";
import ModerationPanel from "../components/admin/ModerationPanel";
import BadgeManager from "../components/admin/BadgeManager";
import LeaderHealthDashboard from "../components/admin/LeaderHealthDashboard";
import TelegramPanel from "../components/admin/TelegramPanel";
import EncuestasAdmin from "../components/admin/EncuestasAdmin";
import FormulariosAdmin from "../components/admin/FormulariosAdmin";
import AdminReportsVisual from "../components/admin/AdminReportsVisual";
import AdminReportes from "./AdminReportes";
import AdminPastoral from "./AdminPastoral";
import AdminAnalisis from "./AdminAnalisis";
import PlanificadorEventos from "./PlanificadorEventos";
import SermonAssistant from "./SermonAssistant";
import RoleRequestsAdmin from "../components/admin/RoleRequestsAdmin";
import AiReportGenerator from "../components/admin/AiReportGenerator";
import AiContentGenerator from "../components/admin/AiContentGenerator";
import TestEmailSender from "../components/admin/TestEmailSender";
import { UpcomingServicesWidget, GivingSummaryWidget, WorkflowCardsWidget } from "../components/admin/DashboardWidgets";
import PastoralCareReport from "../components/admin/PastoralCareReport";
import EmailLogViewer from "../components/admin/EmailLogViewer";
import DataExportPanel from "../components/admin/DataExportPanel";
import ContactInbox from "../components/admin/ContactInbox";
import BulkRegenerate from "./BulkRegenerate";
import { isAdminRole, isSuperAdmin, getEffectiveRole, SUPER_ADMIN_EMAILS } from "@/lib/roles";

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

  const effectiveRole = getEffectiveRole(user);
  const ALLOWED_ROLES_LIST = ['master_admin', 'admin', 'super_admin', 'group_leader', 'casa_vida_leader', 'mentor', 'pastoral_care'];

  const loadData = async () => {
    // Load users separately to avoid silent failures in Promise.allSettled
    let userList = [];
    try {
      userList = await base44.entities.User.list("-created_date", 500);
    } catch (e) {
      console.error("Failed to load users:", e);
    }
    setUsers(userList);

    const results = await Promise.allSettled([
      base44.entities.Asistencia.list("-created_date", 500),
      base44.entities.PeticionOracion.list("-created_date", 200),
      base44.entities.TurnoVoluntario.list("-created_date", 200),
      base44.entities.CasaDeVida.list("-created_date", 200),
      base44.entities.Testimonio.list("-created_date", 200),
      base44.entities.Devocional.list("-created_date", 200),
      base44.entities.UserBadge.list("-created_date", 500),
    ]);
    const vals = results.map(r => r.status === 'fulfilled' ? r.value : []);
    setStats({
      users: userList.length,
      asistencia: vals[0].length,
      peticiones: vals[1].length,
      voluntarios: vals[2].length,
      casas: vals[3].length,
      testimonios: vals[4].length,
      devocionales: vals[5].length,
      badges: vals[6].length,
    });
    setLoading(false);
  };

  useEffect(() => {
    if (ALLOWED_ROLES_LIST.includes(effectiveRole)) loadData();
    else setLoading(false);
  }, [user]);

  if (!user || !ALLOWED_ROLES_LIST.includes(effectiveRole)) {
    return (
      <div className="bg-ndfm-dark min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Denegado</h2>
          <p className="font-serif text-white/60 text-[16px] mb-8">Necesitas un rol de liderazgo para acceder.</p>
          <button onClick={() => navigate("/")} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full">Volver al Inicio</button>
        </div>
      </div>
    );
  }

  // Role-based tab filtering
  const ROLE_TAB_ACCESS = {
    super_admin: null, // full access to everything
    master_admin: null,
    admin: null,
    group_leader: ['dashboard', 'mentoria', 'encuestas', 'reportes'],
    casa_vida_leader: ['dashboard', 'mentoria', 'reportes'],
    mentor: ['dashboard', 'mentoria'],
    pastoral_care: ['dashboard', 'pastoral', 'mentoria'],
  };
  
  const allowedTabs = ROLE_TAB_ACCESS[effectiveRole] ?? null;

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
      case "telegram":
        return <TelegramPanel />;
      case "encuestas":
        return <EncuestasAdmin />;
      case "formularios":
        return <FormulariosAdmin />;
      case "reportes":
        return <div className="space-y-8"><AdminReportsVisual /><DataExportPanel /></div>;
      case "analisis":
        return <AdminAnalisis embedded />;
      case "pastoral":
        return <AdminPastoral embedded />;
      case "cuidado_pastoral":
        return <PastoralCareReport />;
      case "email_logs":
        return <EmailLogViewer />;
      case "contactos":
        return <ContactInbox />;
      case "google_docs":
        return <GoogleDocsPanel />;
      case "bulk_regenerate":
        return <BulkRegenerate embedded />;
      case "planificador":
        return <PlanificadorEventos embedded />;
      case "sermones_ai":
        return <SermonAssistant embedded />;
      case "solicitudes_rol":
        return <RoleRequestsAdmin />;
      case "ai_reportes":
        return <AiReportGenerator />;
      case "ai_contenido":
        return (
          <div className="space-y-8">
            <AiContentGenerator />
            <TestEmailSender />
          </div>
        );
      default:
        return (
          <div className="space-y-8">
            <AdminStatsGrid stats={stats} />
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <AdminQuickActions />
                <UpcomingServicesWidget />
              </div>
              <div className="space-y-6">
                <GivingSummaryWidget />
                <WorkflowCardsWidget />
                <RecentActivityFeed />
              </div>
            </div>
          </div>
        );
    }
  };

  const TABS = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "from-ndfm-gold to-amber-600" },
    { key: "usuarios", label: "Usuarios", icon: Users, color: "from-blue-500 to-indigo-600" },
    { key: "moderacion", label: "Moderación", icon: ShieldCheck, color: "from-purple-500 to-violet-600" },
    { key: "badges", label: "Badges", icon: Award, color: "from-emerald-500 to-teal-600" },
    { key: "mentoria", label: "Mentoría", icon: Heart, color: "from-pink-500 to-rose-600" },
    { key: "telegram", label: "Telegram", icon: Send, color: "from-sky-500 to-blue-600" },
    { key: "encuestas", label: "Encuestas", icon: ClipboardList, color: "from-amber-500 to-orange-600" },
    { key: "formularios", label: "Formularios", icon: FileText, color: "from-cyan-500 to-teal-600" },
    { key: "reportes", label: "Reportes", icon: BarChart3, color: "from-indigo-500 to-purple-600" },
    { key: "analisis", label: "Análisis", icon: Zap, color: "from-lime-500 to-green-600" },
    { key: "pastoral", label: "Pastoral", icon: MessageSquare, color: "from-rose-500 to-pink-600" },
    { key: "planificador", label: "Planificador", icon: Calendar, color: "from-teal-500 to-cyan-600" },
    { key: "sermones_ai", label: "Sermones AI", icon: Mic, color: "from-fuchsia-500 to-purple-600" },
    { key: "solicitudes_rol", label: "Solicitudes", icon: ShieldCheck, color: "from-yellow-500 to-amber-600" },
    { key: "ai_reportes", label: "Reportes IA", icon: Sparkles, color: "from-purple-500 to-indigo-600" },
    { key: "ai_contenido", label: "Contenido IA", icon: Flame, color: "from-emerald-500 to-teal-600" },
    { key: "cuidado_pastoral", label: "Cuidado Pastoral", icon: Heart, color: "from-rose-500 to-red-600" },
    { key: "email_logs", label: "Emails Log", icon: Mail, color: "from-sky-500 to-blue-600" },
    { key: "contactos", label: "Contactos", icon: MessageSquare, color: "from-ndfm-gold to-amber-600" },
    { key: "google_docs", label: "Google Docs", icon: FileSpreadsheet, color: "from-green-500 to-emerald-600" },
    { key: "bulk_regenerate", label: "Bulk Regenerar", icon: Wand2, color: "from-orange-500 to-red-600" },
  ];

  const visibleTabs = allowedTabs ? TABS.filter(t => allowedTabs.includes(t.key)) : TABS;

  return (
    <div className="bg-ndfm-dark min-h-screen flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <AdminSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      </div>
      
      <main className="flex-1 overflow-y-auto">
        {/* Header with Image */}
        <div className="relative">
          <div className="absolute inset-0 h-[160px] lg:h-[120px]">
            <img src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=80" alt="" className="w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-b from-ndfm-dark/60 to-ndfm-dark" />
          </div>
          <div className="relative z-10 px-6 pt-6 pb-4" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
            <div className="flex items-center gap-3 mb-3">
              <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/70 hover:text-ndfm-gold transition-colors">
                <ArrowLeft size={16} />
              </button>
              <button onClick={() => navigate("/")} className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/70 hover:text-ndfm-gold transition-colors">
                <Home size={16} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px] mb-1">ADMINISTRACIÓN</p>
                <h1 className="font-serif font-black text-white text-[22px] lg:text-[28px]">Centro de Comando</h1>
                <p className="font-sans text-[12px] text-white/50 mt-1">Bienvenido, {user.full_name || "Admin"} <span className="text-ndfm-gold/40">({effectiveRole})</span></p>
              </div>
              <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/40 flex items-center justify-center overflow-hidden">
                {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <Shield size={16} className="text-ndfm-gold" />}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Tile Navigation */}
        <div className="lg:hidden px-4 py-4">
          <div className="grid grid-cols-3 gap-3">
            {visibleTabs.map(t => {
              const Icon = t.icon;
              const active = (tab || "dashboard") === t.key;
              return (
                <button key={t.key}
                  onClick={() => t.key === "dashboard" ? navigate("/admin/centro") : navigate(`/admin/centro?tab=${t.key}`)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                    active ? "bg-ndfm-gold/15 border-ndfm-gold/40 shadow-lg" : "bg-ndfm-surface border-white/8 hover:border-white/15"
                  }`}>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center shadow-md`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <span className={`font-sans text-[11px] font-bold ${active ? "text-ndfm-gold" : "text-white/60"}`}>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 lg:p-8">
          {tab && tab !== "dashboard" && (
            <div className="mb-6">
              <h2 className="font-serif font-bold text-white text-[22px]">{TABS.find(t => t.key === tab)?.label || "Dashboard"}</h2>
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
    </div>
  );
}