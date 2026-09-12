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
import { useLanguage } from '@/context/LanguageContext';

const TABS = [
  { id: "ministries", label: "Ministerios", labelEn: "Ministries", icon: LayoutGrid },
  { id: "heatmap", label: "Asistencia", labelEn: "Attendance", icon: BarChart3 },
  { id: "praise", label: "Alabanzas", labelEn: "Praise", icon: Sparkles },
  { id: "pastoral", label: "Pastoral", labelEn: "Pastoral Care", icon: Heart },
];

export default function LeadersHub() {
  const [tab, setTab] = useState("ministries");
  const { lang } = useLanguage();
  const en = lang === 'en';

  return (
    <div className="calm-space embedded-space min-h-screen">
      <Nav />
      <MobileHeader title={en ? "Leaders" : "Líderes"} />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="leaders-hub"
          icon={Users}
          defaultTag={en ? "LEADERS HUB" : "HUB DE LÍDERES"}
          defaultTitle={en ? "Leadership Center" : "Centro de Liderazgo"}
          defaultSubtitle={en ? "A calm, organized space for ministries, pastoral care, and team management." : "Un espacio sereno y organizado para ministerios, cuidado pastoral y gestión de equipos."}
          defaultImage="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1600&q=80"
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 pt-8">
        <MinistryDailyQuest
          ministryId="leaders-hub"
          questTitle="Lidera con Propósito"
          questTitleEn="Lead with Purpose"
          questDescription="Revisa el estado de tu ministerio y conecta con tu equipo"
          questDescriptionEn="Review your ministry's status and connect with your team"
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
                <Icon size={16} /> {en ? t.labelEn : t.label}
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