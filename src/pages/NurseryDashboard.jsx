import { useState, useEffect } from "react";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import SelectionSheet from "@/components/ui/SelectionSheet";
import { useAuth } from "@/lib/AuthContext";
import { isLeaderRole } from "@/lib/roles";
import { useLanguage } from "@/context/LanguageContext";
import { base44 } from "@/api/base44Client";
import NurseryCheckinGrid from "../components/nursery/NurseryCheckinGrid";
import NurseryActivityLog from "../components/nursery/NurseryActivityLog";
import NurseryVolunteers from "../components/nursery/NurseryVolunteers";
import NurseryRegisterForm from "../components/nursery/NurseryRegisterForm";
import NurseryAiSummary from "../components/nursery/NurseryAiSummary";

const TABS = [
  { value: "checkin", es: "Check-in", en: "Check-in" },
  { value: "activity", es: "Actividad", en: "Activity" },
  { value: "ai_watch", es: "IA Vigilancia", en: "AI watch" },
  { value: "volunteers", es: "Voluntarios", en: "Volunteers" },
  { value: "register", es: "Registrar", en: "Register" },
];

export default function NurseryDashboard() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const tx = (es, en) => (lang === "en" ? en : es);
  const isAdmin = isLeaderRole(user);
  const [tab, setTab] = useState("checkin");
  const [children, setChildren] = useState([]);
  const [logs, setLogs] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const [ch, lg, vol] = await Promise.all([
      base44.entities.NurseryChild.list("-created_date", 200),
      base44.entities.NurseryLog.list("-created_date", 100),
      base44.entities.NurseryVolunteer.list("name", 100),
    ]);
    setChildren(ch); setLogs(lg); setVolunteers(vol);
    setLoading(false);
  };
  useEffect(() => { loadData(); }, []);

  return (
    <SpaceFrame image="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=1600&q=70" eyebrow="Guardería Awaken" eyebrowEn="Awaken Nursery" title="Guardería" titleEn="Nursery">
      <div className="mx-auto max-w-5xl px-4 pb-10 lg:px-10">
        <div className="mb-3">
          <SelectionSheet label={tx("Sección", "Section")} value={tab} onChange={setTab} className="w-full"
            options={TABS.map(t => ({ value: t.value, label: tx(t.es, t.en) }))}
            triggerClassName="w-full rounded-full border border-[#D9B972]/60 bg-calm-paper px-4 text-sm font-semibold text-calm-ink" />
        </div>
        <div className="gold-glow relative rounded-2xl border border-[#D9B972]/30 bg-ndfm-dark p-3 text-white">
          {loading ? (
            <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-4 border-white/10 border-t-[#D9B972]" /></div>
          ) : (
            <>
              {tab === "checkin" && <NurseryCheckinGrid children={children} onRefresh={loadData} user={user} />}
              {tab === "activity" && <NurseryActivityLog children={children} logs={logs} user={user} onRefresh={loadData} />}
              {tab === "ai_watch" && <NurseryAiSummary children={children} logs={logs} user={user} />}
              {tab === "volunteers" && <NurseryVolunteers volunteers={volunteers} isAdmin={isAdmin} onRefresh={loadData} />}
              {tab === "register" && <NurseryRegisterForm onRefresh={loadData} />}
            </>
          )}
        </div>
      </div>
    </SpaceFrame>
  );
}