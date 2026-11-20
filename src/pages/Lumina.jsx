import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { useNavigate } from "react-router-dom";
import { useTenant } from "@/context/TenantContext";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { motion } from "framer-motion";
import { Loader2, Calendar, Users, Heart, DollarSign, Target, BookOpen, MapPin, Zap } from "lucide-react";
import { format } from "date-fns";

import LuminaQuickNav from "../components/lumina/LuminaQuickNav";
import LuminaStatCard from "../components/lumina/LuminaStatCard";
import LuminaLiveBar from "../components/lumina/LuminaLiveBar";
import LuminaUpcomingServices from "../components/lumina/LuminaUpcomingServices";
import LuminaPeoplePreview from "../components/lumina/LuminaPeoplePreview";
import LuminaAiInsights from "../components/lumina/LuminaAiInsights";
import LuminaAnalyticsPreview from "../components/lumina/LuminaAnalyticsPreview";
import LuminaNetworkSelector from "../components/lumina/LuminaNetworkSelector";
import ServiceDetailPanel from "../components/service/ServiceDetailPanel";
import ServiceFormModal from "../components/service/ServiceFormModal";

export default function Lumina() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const { currentCampus } = useTenant();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({});
  const [attendanceData, setAttendanceData] = useState([]);
  const [donationData, setDonationData] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [detailService, setDetailService] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editService, setEditService] = useState(null);

  useEffect(() => {
    if (!isAdmin) { setLoading(false); return; }
    loadAll();
  }, []);

  const loadAll = async () => {
    const [svc, events, registros, donaciones, alerts, asistencias, users] = await Promise.all([
      base44.entities.ServicioSemanal.list("-date", 200).catch(() => []),
      base44.entities.Evento.list("-date", 100).catch(() => []),
      base44.entities.RegistroEvento.list("-created_date", 500).catch(() => []),
      base44.entities.Donacion.list("-created_date", 200).catch(() => []),
      base44.entities.PastoralAlert.list("-created_date", 10).catch(() => []),
      base44.entities.Asistencia.list("-date", 500).catch(() => []),
      base44.entities.User.list("-created_date", 1000).catch(() => []),
    ]);

    setServices(svc);

    const totalMembers = users.length;
    const totalDonations = donaciones.reduce((s, d) => s + (d.amount || 0), 0);
    const pendingAlerts = alerts.filter(a => a.status === "pendiente").length;
    setStats({ totalMembers, totalEvents: events.length, totalDonations, totalRegistrations: registros.length, pendingAlerts });
    setRecentAlerts(alerts.filter(a => a.status === "pendiente").slice(0, 5));

    // Attendance chart
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const monthMap = {};
    asistencias.forEach(a => {
      try { const d = new Date(a.date); monthMap[months[d.getMonth()]] = (monthMap[months[d.getMonth()]] || 0) + 1; } catch {}
    });
    setAttendanceData(months.slice(0, new Date().getMonth() + 1).map(m => ({ month: m, asistencia: monthMap[m] || 0 })));

    // Donations by cause
    const causeMap = {};
    donaciones.forEach(d => { const c = d.project_name || "General"; causeMap[c] = (causeMap[c] || 0) + (d.amount || 0); });
    setDonationData(Object.entries(causeMap).map(([name, value]) => ({ name, value })));

    setLoading(false);
  };

  const handleSaveService = async (data) => {
    if (editService) await base44.entities.ServicioSemanal.update(editService.id, data);
    else await base44.entities.ServicioSemanal.create(data);
    const svc = await base44.entities.ServicioSemanal.list("-date", 200);
    setServices(svc);
    setShowForm(false);
    setEditService(null);
  };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center px-6">
          <Zap size={32} className="text-ndfm-gold mx-auto mb-3" />
          <h2 className="font-serif font-bold text-white text-[20px] mb-2">Acceso Restringido</h2>
          <p className="font-sans text-white/40 text-[13px]">Lumina está disponible para líderes y administradores.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {loading ? (
        <div className="flex justify-center py-24"><Loader2 size={32} className="animate-spin text-ndfm-gold" /></div>
      ) : (
        <div className="pb-4">
          <div className="max-w-[1300px] mx-auto space-y-6">

            {/* ═══ LIVE BAR ═══ */}
            <LuminaLiveBar services={services} />

            {/* ═══ QUICK NAV ═══ */}
            <LuminaQuickNav />

            {/* ═══ STAT CARDS ═══ */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <LuminaStatCard icon={Calendar} label="Servicios" value={services.length} sub="planificados" color="bg-[#D9B972]/15 text-[#D9B972]" delay={0} onClick={() => { navigate("/service-planner"); window.scrollTo(0, 0); }} />
              <LuminaStatCard icon={Users} label="Miembros" value={stats.totalMembers || 0} color="bg-[#D9B972]/15 text-[#D9B972]" delay={0.05} onClick={() => { navigate("/people-crm"); window.scrollTo(0, 0); }} />
              <LuminaStatCard icon={DollarSign} label="Ofrendas" value={`$${(stats.totalDonations || 0).toLocaleString()}`} color="bg-[#D9B972]/15 text-[#D9B972]" delay={0.1} onClick={() => { navigate("/donaciones"); window.scrollTo(0, 0); }} />
              <LuminaStatCard icon={Heart} label="Alertas" value={stats.pendingAlerts || 0} sub="pendientes" color="bg-[#D9B972]/15 text-[#D9B972]" delay={0.15} onClick={() => { navigate("/admin/pastoral"); window.scrollTo(0, 0); }} />
              <LuminaStatCard icon={Target} label="Eventos" value={stats.totalEvents || 0} color="bg-[#D9B972]/15 text-[#D9B972]" delay={0.2} onClick={() => { navigate("/calendario"); window.scrollTo(0, 0); }} />
            </div>

            {/* ═══ NETWORKS ═══ */}
            <LuminaNetworkSelector />

            {/* ═══ MAIN GRID ═══ */}
            <div className="grid lg:grid-cols-5 gap-6">
              {/* Left: Services */}
              <div className="lg:col-span-3 space-y-6">
                <LuminaUpcomingServices
                  services={services}
                  onSelect={setDetailService}
                  onNew={() => { setEditService(null); setShowForm(true); }}
                />
                <LuminaAnalyticsPreview attendanceData={attendanceData} donationData={donationData} />
              </div>

              {/* Right: People + AI */}
              <div className="lg:col-span-2 space-y-6">
                <LuminaPeoplePreview
                  alertCount={stats.pendingAlerts || 0}
                  memberCount={stats.totalMembers || 0}
                  recentAlerts={recentAlerts}
                />
                <LuminaAiInsights
                  services={services}
                  memberCount={stats.totalMembers || 0}
                  alertCount={stats.pendingAlerts || 0}
                  donationTotal={stats.totalDonations || 0}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Service Modals */}
      {detailService && (
        <ServiceDetailPanel
          service={detailService}
          isAdmin={isAdmin}
          onEdit={(s) => { setEditService(s); setDetailService(null); setShowForm(true); }}
          onClose={() => setDetailService(null)}
          onRefresh={loadAll}
        />
      )}
      {showForm && (
        <ServiceFormModal
          service={editService}
          onSave={handleSaveService}
          onClose={() => { setShowForm(false); setEditService(null); }}
        />
      )}

    </div>
  );
}