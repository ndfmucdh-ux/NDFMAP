import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Nav from "../components/Nav";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { ArrowLeft, Users, Calendar, DollarSign, BarChart3, MessageCircle, StickyNote, AlertTriangle, BookOpen, GraduationCap } from "lucide-react";
import CasaMembers from "../components/casas/CasaMembers";
import CasaClasses from "../components/casas/CasaClasses";
import CasaAttendance from "../components/casas/CasaAttendance";
import CasaFinances from "../components/casas/CasaFinances";
import CasaIncidents from "../components/casas/CasaIncidents";
import CasaNotes from "../components/casas/CasaNotes";
import CasaChat from "../components/casas/CasaChat";
import CasaMetrics from "../components/casas/CasaMetrics";
import CasaItinerary from "../components/casas/CasaItinerary";
import CasaDiscipulado from "../components/casas/CasaDiscipulado";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const TABS = [
  { id: "members", label: "Miembros", icon: Users },
  { id: "discipulado", label: "Discipulado", icon: GraduationCap },
  { id: "classes", label: "Clases", icon: BookOpen },
  { id: "attendance", label: "Asistencia", icon: Calendar },
  { id: "finances", label: "Finanzas", icon: DollarSign },
  { id: "metrics", label: "Métricas", icon: BarChart3 },
  { id: "incidents", label: "Incidentes", icon: AlertTriangle },
  { id: "notes", label: "Notas", icon: StickyNote },
  { id: "chat", label: "Chat", icon: MessageCircle },
];

export default function CasaDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const casaId = params.get("id");
  const isAdmin = isAdminRole(user);

  const [casa, setCasa] = useState(null);
  const [tab, setTab] = useState("members");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!casaId) { navigate("/casas-de-vida"); return; }
    base44.entities.CasaDeVida.filter({ id: casaId }, "-created_date", 1).then(res => {
      if (res.length === 0) { navigate("/casas-de-vida"); return; }
      const c = res[0];
      // Security: only leader or admin can access dashboard
      if (c.leader_email !== user?.email && !isAdmin) {
        // Show itinerary only
        setCasa(c);
        setTab("itinerary");
      } else {
        setCasa(c);
      }
      setLoading(false);
    });
  }, [casaId, user?.email]);

  const isLeader = casa && (casa.leader_email === user?.email || isAdmin);

  if (loading) return (
    <div className="bg-ndfm-dark min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-ndfm-gold/20 border-t-ndfm-gold rounded-full animate-spin" />
    </div>
  );

  if (!casa) return null;

  // Non-leaders see only itinerary
  if (!isLeader) {
    return (
      <div className="bg-ndfm-dark min-h-screen pb-24 lg:pb-0">
        <Nav />
        <div className="pt-24 px-4 lg:px-20 max-w-[900px] mx-auto">
          <button onClick={() => navigate("/casas-de-vida")} className="flex items-center gap-2 text-white/40 hover:text-ndfm-gold font-sans text-[12px] font-bold mb-6"><ArrowLeft size={14} /> Volver</button>
          <CasaItinerary casa={casa} />
        </div>
      </div>
    );
  }

  const TabContent = {
    members: CasaMembers,
    discipulado: CasaDiscipulado,
    classes: CasaClasses,
    attendance: CasaAttendance,
    finances: CasaFinances,
    metrics: CasaMetrics,
    incidents: CasaIncidents,
    notes: CasaNotes,
    chat: CasaChat,
  }[tab];

  return (
    <div className="bg-ndfm-dark min-h-screen pb-24 lg:pb-0">
      <Nav />
      <div className="pt-24 px-4 lg:px-20 max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate("/casas-de-vida")} className="p-2 rounded-full hover:bg-white/10 text-white/40"><ArrowLeft size={18} /></button>
          <div className="flex-1 min-w-0">
            <h1 className="font-serif font-bold text-white text-[22px] truncate">{casa.name}</h1>
            <p className="font-sans text-[12px] text-white/40">{casa.day} a las {casa.time} · {casa.zone || "Sin zona"}</p>
          </div>
          {casa.status === "pendiente" && <span className="font-sans text-[10px] bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full">Pendiente</span>}
        </div>

        <MinistryDailyQuest
          ministryId={`casa-${casaId}`}
          questTitle="Lidera tu Casa"
          questDescription="Registra asistencia o envía un mensaje a tu grupo"
          xpReward={25}
        />

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-4 mb-6 -mx-1 px-1">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-sans text-[11px] font-bold transition-all ${tab === t.id ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/40 hover:text-white/70 border border-white/5"}`}>
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {TabContent && <TabContent casa={casa} user={user} isAdmin={isAdmin} />}
      </div>
    </div>
  );
}