import { useState } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { Users, LayoutGrid, Heart, BarChart3, Sparkles } from "lucide-react";
import LeadersMinistryTabs from "../components/leaders/LeadersMinistryTabs";
import PastoralCareTab from "../components/leaders/PastoralCareTab";
import AttendanceHeatmap from "../components/leaders/AttendanceHeatmap";
import AnonymousPraiseWall from "../components/leaders/AnonymousPraiseWall";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const TABS = [
  { id: "ministries", label: "Ministerios", icon: LayoutGrid },
  { id: "heatmap", label: "Asistencia", icon: BarChart3 },
  { id: "praise", label: "Alabanzas", icon: Sparkles },
  { id: "pastoral", label: "Pastoral", icon: Heart },
];

export default function LeadersHub() {
  const [tab, setTab] = useState("ministries");

  return (
    <div className="calm-space embedded-space min-h-screen">
      <Nav />
      <MobileHeader title="Líderes" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="leaders-hub"
          icon={Users}
          defaultTag="HUB DE LÍDERES"
          defaultTitle="Centro de Liderazgo"
          defaultSubtitle="Un espacio sereno y organizado para ministerios, cuidado pastoral y gestión de equipos."
          defaultImage="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1600&q=80"
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 pt-8">
        <MinistryDailyQuest
          ministryId="leaders-hub"
          questTitle="Lidera con Propósito"
          questDescription="Revisa el estado de tu ministerio y conecta con tu equipo"
          xpReward={30}
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-8">
        {/* Mobile Back */}
        <div className="lg:hidden mb-4"><BackButton /></div>
        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 -mx-1 px-1">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full font-sans text-[13px] font-bold transition-all border whitespace-nowrap shrink-0 ${
                  tab === t.id ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold" : "bg-white/[0.03] text-white/50 border-white/[0.08] hover:border-white/20"
                }`}>
                <Icon size={16} /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === "ministries" && <LeadersMinistryTabs />}
        {tab === "heatmap" && <AttendanceHeatmap />}
        {tab === "praise" && <AnonymousPraiseWall />}
        {tab === "pastoral" && <PastoralCareTab />}
      </div>

      <Footer />
    </div>
  );
}