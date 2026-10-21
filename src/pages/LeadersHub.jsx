import { useState } from "react";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { LayoutGrid, Heart, BarChart3, Sparkles } from "lucide-react";
import LeadersMinistryTabs from "../components/leaders/LeadersMinistryTabs";
import PastoralCareTab from "../components/leaders/PastoralCareTab";
import AttendanceHeatmap from "../components/leaders/AttendanceHeatmap";
import AnonymousPraiseWall from "../components/leaders/AnonymousPraiseWall";
import { useLanguage } from '@/context/LanguageContext';

const TABS = [
  { id: "ministries", label: "Ministerios", labelEn: "Ministries", icon: LayoutGrid },
  { id: "heatmap", label: "Asistencia", labelEn: "Attendance", icon: BarChart3 },
  { id: "praise", label: "Alabanzas", labelEn: "Praise", icon: Sparkles },
  { id: "pastoral", label: "Pastoral", labelEn: "Pastoral", icon: Heart },
];

export default function LeadersHub() {
  const [tab, setTab] = useState("ministries");
  const { lang } = useLanguage();
  const en = lang === 'en';

  return (
    <SpaceFrame image="https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1600&q=70" eyebrow="Hub de líderes" eyebrowEn="Leaders hub" title="Centro de Liderazgo" titleEn="Leadership Center"
      description="Un espacio sereno para ministerios, cuidado pastoral y equipos." descriptionEn="A calm space for ministries, pastoral care, and teams.">
      <div className="max-w-6xl mx-auto px-5 lg:px-10 pb-12">
        <div role="tablist" aria-label={en ? 'Leaders sections' : 'Secciones de líderes'} className="space-tabs flex gap-1 p-1 mb-8 rounded-2xl bg-calm-sand overflow-x-auto">
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} role="tab" aria-selected={active} onClick={() => setTab(t.id)}
                className={`flex flex-1 min-h-11 items-center justify-center gap-2 px-3 rounded-xl font-body text-[13px] font-medium whitespace-nowrap transition-colors ${active ? "bg-calm-paper text-calm-ink shadow-sm" : "text-calm-muted"}`}>
                <t.icon size={16} strokeWidth={1.75} /> <span className="hidden sm:inline">{en ? t.labelEn : t.label}</span>
              </button>
            );
          })}
        </div>
        <div className="embedded-space">
          {tab === "ministries" && <LeadersMinistryTabs />}
          {tab === "heatmap" && <AttendanceHeatmap />}
          {tab === "praise" && <AnonymousPraiseWall />}
          {tab === "pastoral" && <PastoralCareTab />}
        </div>
      </div>
    </SpaceFrame>
  );
}