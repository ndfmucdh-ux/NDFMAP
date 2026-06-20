import { useState, useEffect, useMemo } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Users, Shield, RefreshCw, Database, Cloud, ArrowUpDown } from "lucide-react";
import { toast } from "sonner";
import PeopleTable from "../components/people/PeopleTable";
import PersonDetailPanel from "../components/people/PersonDetailPanel";
import CrmStatsBar from "../components/people/CrmStatsBar";
import BreezePeopleTab from "../components/people/BreezePeopleTab";

export default function PeopleCRM() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [engagementData, setEngagementData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("local");
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const ADMIN_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "pastoral_care"];

  const loadData = async () => {
    setRefreshing(true);
    const [usersRes, engRes] = await Promise.allSettled([
      base44.entities.User.list("-created_date", 1000),
      base44.functions.invoke("computeEngagement", {}),
    ]);
    if (usersRes.status === "fulfilled") setMembers(usersRes.value);
    if (engRes.status === "fulfilled") setEngagementData(engRes.value.data);
    setLoading(false);
    setRefreshing(false);
  };

  const loadSyncState = async () => {
    try {
      const states = await base44.entities.SyncState.filter({ sync_type: 'breeze_people' }, "-updated_date", 1);
      if (states[0]) setLastSync(states[0].last_sync);
    } catch {}
  };

  const handleBreezeSync = async () => {
    setSyncing(true);
    try {
      const res = await base44.functions.invoke("syncBreezePeople", {});
      setLastSync(new Date().toISOString());
      toast.success(`Sincronización completada: ${res.data?.updated || 0} actualizados, ${res.data?.total_breeze || 0} personas en Breeze`);
      loadData();
    } catch (e) {
      toast.error("Error en la sincronización: " + e.message);
    }
    setSyncing(false);
  };

  const handleEventSync = async () => {
    setSyncing(true);
    try {
      const res = await base44.functions.invoke("syncBreezeEvents", {});
      toast.success(`Eventos sincronizados: ${res.data?.created || 0} creados, ${res.data?.updated || 0} actualizados`);
    } catch (e) {
      toast.error("Error sincronizando eventos: " + e.message);
    }
    setSyncing(false);
  };

  useEffect(() => {
    if (user && ADMIN_ROLES.includes(user.role)) {
      loadData();
      loadSyncState();
    } else setLoading(false);
  }, [user]);

  // Build email -> engagement map for table
  const engagementMap = useMemo(() => {
    if (!engagementData?.members) return {};
    const map = {};
    engagementData.members.forEach(m => { map[m.email] = m; });
    return map;
  }, [engagementData]);

  if (!user || !ADMIN_ROLES.includes(user.role)) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
          <Shield size={56} className="text-red-500/50 mx-auto mb-6" />
          <h2 className="font-serif font-black text-white text-[28px] mb-4">Acceso Restringido</h2>
          <p className="font-serif text-white/60 text-[16px]">Solo líderes y administradores pueden acceder al CRM de Personas.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-20 lg:pt-28 pb-32 px-4 lg:px-20 max-w-[1400px] mx-auto">
        <div className="hidden lg:block mb-4"><BackButton /></div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-[3px]">CRM 360°</span>
            <h1 className="font-serif font-black text-white text-[24px] lg:text-[36px] flex items-center gap-3">
              <Users size={28} className="text-ndfm-gold" /> Personas
            </h1>
            <p className="font-sans text-[12px] text-white/40 mt-1">Vista completa del engagement de cada miembro</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleBreezeSync} disabled={syncing}
              className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 font-sans text-[11px] font-bold px-4 py-2 rounded-full transition-all">
              <ArrowUpDown size={13} className={syncing ? "animate-spin" : ""} /> {syncing ? "Sincronizando..." : "Sync Breeze"}
            </button>
            <button onClick={handleEventSync} disabled={syncing}
              className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:bg-purple-500/20 font-sans text-[11px] font-bold px-4 py-2 rounded-full transition-all">
              <Cloud size={13} /> Sync Eventos
            </button>
            <button onClick={loadData} disabled={refreshing}
              className="flex items-center gap-2 bg-white/5 border border-white/10 text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/30 font-sans text-[11px] font-bold px-4 py-2 rounded-full transition-all">
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} /> Actualizar
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mb-4">
          <button onClick={() => setActiveTab("local")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-[12px] font-bold border transition-all ${activeTab === "local" ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "text-white/50 border-white/15 hover:border-white/30"}`}>
            <Database size={13} /> App ({members.length})
          </button>
          <button onClick={() => setActiveTab("breeze")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-[12px] font-bold border transition-all ${activeTab === "breeze" ? "bg-blue-500 text-white border-blue-500" : "text-white/50 border-white/15 hover:border-white/30"}`}>
            <Cloud size={13} /> Breeze ChMS
          </button>
          {lastSync && (
            <span className="font-sans text-[10px] text-white/25 ml-2">Última sync: {new Date(lastSync).toLocaleString()}</span>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : activeTab === "local" ? (
          <>
            <CrmStatsBar summary={engagementData?.summary} />
            <PeopleTable members={members} onSelectPerson={setSelectedPerson} engagementMap={engagementMap} />
          </>
        ) : (
          <BreezePeopleTab />
        )}
      </div>

      {selectedPerson && (
        <PersonDetailPanel
          person={selectedPerson}
          onClose={() => setSelectedPerson(null)}
          engagementData={engagementMap[selectedPerson.email]}
        />
      )}
      <Footer />
    </div>
  );
}