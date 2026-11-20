import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Shield, ArrowUpRight } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import AdminToolPicker from "@/components/admin/AdminToolPicker";
import { ADMIN_GROUPS, visibleGroups, groupOfTool } from "@/components/admin/adminNavigation";
import { useLanguage } from '@/context/LanguageContext';
import GoogleDocsPanel from "../components/admin/GoogleDocsPanel";
import AdminStatsGrid from "../components/admin/AdminStatsGrid";
import AdminQuickActions from "../components/admin/AdminQuickActions";
import RecentActivityFeed from "../components/admin/RecentActivityFeed";
import UserManagement from "../components/admin/UserManagement";
import ModerationPanel from "../components/admin/ModerationPanel";
import LeaderHealthDashboard from "../components/admin/LeaderHealthDashboard";
import TelegramPanel from "../components/admin/TelegramPanel";
import EncuestasAdmin from "../components/admin/EncuestasAdmin";
import FormulariosAdmin from "../components/admin/FormulariosAdmin";
import AdminReportsVisual from "../components/admin/AdminReportsVisual";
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
import { getEffectiveRole } from "@/lib/roles";

const ALLOWED_ROLES_LIST = ['master_admin', 'admin', 'super_admin', 'group_leader', 'casa_vida_leader', 'mentor', 'pastoral_care'];
const ROLE_TAB_ACCESS = {
  super_admin: null, master_admin: null, admin: null,
  group_leader: ['dashboard', 'mentoria', 'encuestas', 'reportes'],
  casa_vida_leader: ['dashboard', 'mentoria', 'reportes'],
  mentor: ['dashboard', 'mentoria'],
  pastoral_care: ['dashboard', 'pastoral', 'mentoria'],
};
const HERO = "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=70";

export default function AdminCentro() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const en = lang === 'en';
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const tab = params.get("tab") || "dashboard";
  const effectiveRole = getEffectiveRole(user);

  const loadData = async () => {
    let userList = [];
    try { userList = await base44.entities.User.list("-created_date", 500); } catch (e) { console.error("Failed to load users:", e); }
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
    setStats({ users: userList.length, asistencia: vals[0].length, peticiones: vals[1].length, voluntarios: vals[2].length, casas: vals[3].length, testimonios: vals[4].length, devocionales: vals[5].length, badges: vals[6].length });
    setLoading(false);
  };

  useEffect(() => {
    if (ALLOWED_ROLES_LIST.includes(effectiveRole)) loadData();
    else setLoading(false);
  }, [user]);

  if (!user || !ALLOWED_ROLES_LIST.includes(effectiveRole)) {
    return (
      <SpaceFrame image={HERO} eyebrow="Administración" eyebrowEn="Administration" title="Acceso restringido" titleEn="Restricted access">
        <div className="mx-auto max-w-md px-4 pb-12 text-center">
          <Shield size={40} className="mx-auto mb-4 text-calm-gold" />
          <p className="mb-6 text-calm-muted">{en ? 'You need a leadership role to open this area.' : 'Necesitas un rol de liderazgo para entrar a esta área.'}</p>
          <button onClick={() => navigate("/")} className="btn-primary">{en ? 'Back to home' : 'Volver al inicio'}</button>
        </div>
      </SpaceFrame>
    );
  }

  const groups = visibleGroups(ROLE_TAB_ACCESS[effectiveRole] ?? null).filter(g => g.key !== 'conexiones');
  const connections = ADMIN_GROUPS.find(g => g.key === 'conexiones').tools;
  const activeTool = groupOfTool(tab)?.tools.find(t => t.key === tab);

  const renderContent = () => {
    switch (tab) {
      case "usuarios": return <UserManagement users={users} onRefresh={loadData} />;
      case "moderacion": return <ModerationPanel />;
      case "mentoria": return <LeaderHealthDashboard />;
      case "telegram": return <TelegramPanel />;
      case "encuestas": return <EncuestasAdmin />;
      case "formularios": return <FormulariosAdmin />;
      case "reportes": return <div className="space-y-8"><AdminReportsVisual /><DataExportPanel /></div>;
      case "analisis": return <AdminAnalisis embedded />;
      case "pastoral": return <AdminPastoral embedded />;
      case "cuidado_pastoral": return <PastoralCareReport />;
      case "email_logs": return <EmailLogViewer />;
      case "contactos": return <ContactInbox />;
      case "google_docs": return <GoogleDocsPanel />;
      case "bulk_regenerate": return <BulkRegenerate embedded />;
      case "planificador": return <PlanificadorEventos embedded />;
      case "sermones_ai": return <SermonAssistant embedded />;
      case "solicitudes_rol": return <RoleRequestsAdmin />;
      case "ai_reportes": return <AiReportGenerator />;
      case "ai_contenido": return <div className="space-y-8"><AiContentGenerator /><TestEmailSender /></div>;
      default:
        return (
          <div className="space-y-6">
            <AdminStatsGrid stats={stats} />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2"><AdminQuickActions /><UpcomingServicesWidget /></div>
              <div className="space-y-6"><GivingSummaryWidget /><WorkflowCardsWidget /><RecentActivityFeed /></div>
            </div>
          </div>
        );
    }
  };

  return (
    <SpaceFrame image={HERO} eyebrow="Administración" eyebrowEn="Administration" title="Centro de Administración" titleEn="Admin Center"
      description={user.full_name ? `${en ? 'Welcome' : 'Bienvenido'}, ${user.full_name}` : undefined}>
      <AdminToolPicker groups={groups} tab={tab} />
      <div className="mx-auto max-w-6xl px-4 pb-10 lg:px-10">
        {tab !== "dashboard" && activeTool && <h2 className="mb-3 font-display text-2xl text-calm-ink">{en ? activeTool.labelEn : activeTool.label}</h2>}
        <div className="gold-glow relative rounded-2xl border border-[#D9B972]/30 bg-ndfm-dark p-3 text-white lg:p-6">
          {loading ? (
            <div className="flex h-60 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-[#D9B972]" /></div>
          ) : renderContent()}
        </div>
        {tab === "dashboard" && !loading && (
          <div className="mt-6">
            <h2 className="mb-3 font-display text-xl text-calm-ink">{en ? 'Connections' : 'Conexiones'}</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {connections.map(c => (
                <Link key={c.key} to={c.href} className="gold-glow relative flex min-h-14 items-center justify-between gap-2 rounded-2xl border border-[#D9B972]/30 bg-calm-paper px-3 py-3 text-sm font-semibold text-calm-ink">
                  <span>{en ? c.labelEn : c.label}</span><ArrowUpRight size={14} className="shrink-0 text-calm-gold" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </SpaceFrame>
  );
}