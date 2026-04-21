import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Baby, LogIn, ClipboardList, Users, UserPlus, Brain } from "lucide-react";
import NurseryCheckinGrid from "../components/nursery/NurseryCheckinGrid";
import NurseryActivityLog from "../components/nursery/NurseryActivityLog";
import NurseryVolunteers from "../components/nursery/NurseryVolunteers";
import NurseryRegisterForm from "../components/nursery/NurseryRegisterForm";
import NurseryAiSummary from "../components/nursery/NurseryAiSummary";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const TABS = [
  { id: "checkin", label: "Check-in", icon: LogIn },
  { id: "activity", label: "Actividad", icon: ClipboardList },
  { id: "ai_watch", label: "IA Vigilancia", icon: Brain },
  { id: "volunteers", label: "Voluntarios", icon: Users },
  { id: "register", label: "Registrar", icon: UserPlus },
];

export default function NurseryDashboard() {
  const { user } = useAuth();
  const isAdmin = ["master_admin", "admin", "pastor", "lider"].includes(user?.role);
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
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Guardería" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="nursery-dashboard"
          icon={Baby}
          defaultTag="GUARDERÍA UCDH"
          defaultTitle="Guardería en Vivo"
          defaultSubtitle="Check-in seguro, seguimiento de actividad y comunicación con padres en tiempo real."
          defaultImage="https://images.unsplash.com/photo-1587654780401-74e7ecf63929?w=1600&q=80"
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 pt-8">
        <MinistryDailyQuest
          ministryId="nursery"
          questTitle="Cuidado con Amor"
          questDescription="Registra la actividad de un niño en la guardería hoy"
          xpReward={25}
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-8">
        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-4 mb-6 -mx-1 px-1">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-[12px] font-bold transition-all whitespace-nowrap border ${
                  tab === t.id ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/3 text-white/50 border-white/8 hover:border-white/20"
                }`}>
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin" /></div>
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

      <Footer />
    </div>
  );
}