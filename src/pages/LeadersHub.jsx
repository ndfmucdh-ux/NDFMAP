import { useState } from "react";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { LayoutGrid, Heart, BarChart3, Sparkles } from "lucide-react";
import SelectionSheet from "@/components/ui/SelectionSheet";
import LeadersMinistryTabs from "../components/leaders/LeadersMinistryTabs";
import PastoralCareTab from "../components/leaders/PastoralCareTab";
import AttendanceHeatmap from "../components/leaders/AttendanceHeatmap";
import AnonymousPraiseWall from "../components/leaders/AnonymousPraiseWall";
import { useLanguage } from '@/context/LanguageContext';

import Lumina from "./Lumina";
import TareasLiderazgo from "./TareasLiderazgo";
import LeadersDashboard from "./LeadersDashboard";
import AdminCrecimiento from "./AdminCrecimiento";
import { useSearchParams } from "react-router-dom";

const TABS = [
  { id: "lumina", label: "Lumina", labelEn: "Lumina", icon: Sparkles },
  { id: "panel", label: "Panel de líderes", labelEn: "Leaders panel", icon: LayoutGrid },
  { id: "tareas", label: "Tareas", labelEn: "Tasks", icon: LayoutGrid },
  { id: "crecimiento", label: "Crecimiento", labelEn: "Growth", icon: BarChart3 },
  { id: "ministries", label: "Ministerios", labelEn: "Ministries", icon: LayoutGrid },
  { id: "heatmap", label: "Asistencia", labelEn: "Attendance", icon: BarChart3 },
  { id: "praise", label: "Alabanzas", labelEn: "Praise", icon: Sparkles },
  { id: "pastoral", label: "Pastoral", labelEn: "Pastoral", icon: Heart },
];

export default function LeadersHub() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "ministries");
  const { lang } = useLanguage();
  const en = lang === 'en';

  return (
    <SpaceFrame image="https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1600&q=70" eyebrow="Hub de líderes" eyebrowEn="Leaders hub" title="Centro de Liderazgo" titleEn="Leadership Center">
      <div className="max-w-6xl mx-auto px-4 lg:px-10 pb-12">
        <div className="mb-4">
          <SelectionSheet label={en ? 'Section' : 'Sección'} value={tab} onChange={setTab} className="w-full"
            options={TABS.map(t => ({ value: t.id, label: en ? t.labelEn : t.label }))}
            triggerClassName="w-full rounded-full border border-[#D9B972]/60 bg-calm-paper px-4 text-sm font-semibold text-calm-ink" />
        </div>
        <div className="embedded-space">
          {tab === "lumina" && <Lumina />}
          {tab === "panel" && <LeadersDashboard />}
          {tab === "tareas" && <TareasLiderazgo />}
          {tab === "crecimiento" && <AdminCrecimiento />}
          {tab === "ministries" && <LeadersMinistryTabs />}
          {tab === "heatmap" && <AttendanceHeatmap />}
          {tab === "praise" && <AnonymousPraiseWall />}
          {tab === "pastoral" && <PastoralCareTab />}
        </div>
      </div>
    </SpaceFrame>
  );
}