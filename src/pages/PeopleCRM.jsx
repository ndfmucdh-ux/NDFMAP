import { useState, useEffect, useMemo } from "react";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { RefreshCw, Cloud, ArrowUpDown } from "lucide-react";
import { toast } from "sonner";
import PeopleTable from "../components/people/PeopleTable";
import PersonDetailPanel from "../components/people/PersonDetailPanel";
import CrmStatsBar from "../components/people/CrmStatsBar";
import BreezePeopleTab from "../components/people/BreezePeopleTab";

const ADMIN_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "pastoral_care"];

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
  const allowed = user && ADMIN_ROLES.includes(user.role);

  const loadData = async () => {
    setRefreshing(true);
    const [usersRes, engRes] = await Promise.allSettled([base44.entities.User.list("-created_date", 1000), base44.functions.invoke("computeEngagement", {})]);
    if (usersRes.status === "fulfilled") setMembers(usersRes.value);
    if (engRes.status === "fulfilled") setEngagementData(engRes.value.data);
    setLoading(false); setRefreshing(false);
  };

  const handleBreezeSync = async () => {
    setSyncing(true);
    try {
      const res = await base44.functions.invoke("syncBreezePeople", {});
      setLastSync(new Date().toISOString());
      toast.success(`Sincronización completada: ${res.data?.updated || 0} actualizados`);
      loadData();
    } catch (e) { toast.error("Error en la sincronización: " + e.message); }
    setSyncing(false);
  };

  const handleEventSync = async () => {
    setSyncing(true);
    try {
      const res = await base44.functions.invoke("syncBreezeEvents", {});
      toast.success(`Eventos sincronizados: ${res.data?.created || 0} creados, ${res.data?.updated || 0} actualizados`);
    } catch (e) { toast.error("Error sincronizando eventos: " + e.message); }
    setSyncing(false);
  };

  useEffect(() => {
    if (!allowed) { setLoading(false); return; }
    loadData();
    base44.entities.SyncState.filter({ sync_type: 'breeze_people' }, "-updated_date", 1).then(s => { if (s[0]) setLastSync(s[0].last_sync); }).catch(() => {});
  }, [user]);

  const engagementMap = useMemo(() => Object.fromEntries((engagementData?.members || []).map(m => [m.email, m])), [engagementData]);

  const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-full border border-calm-line bg-calm-paper px-4 font-body text-sm text-calm-ink disabled:opacity-50";

  return (
    <SpaceFrame eyebrow="Personas" eyebrowEn="People" title="Personas" titleEn="People" description="Una vista clara de cada miembro y su participación." descriptionEn="A clear view of every member and their engagement.">
      <div className="max-w-6xl mx-auto px-5 lg:px-10 pb-12">
        {!allowed ? (
          <p className="font-body text-calm-muted">Solo líderes y administradores pueden acceder a Personas.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-6">
              <button onClick={handleBreezeSync} disabled={syncing} className={actionClass}><ArrowUpDown size={15} className={syncing ? "animate-spin" : ""} /> Breeze</button>
              <button onClick={handleEventSync} disabled={syncing} className={actionClass}><Cloud size={15} /> Eventos</button>
              <button onClick={loadData} disabled={refreshing} className={actionClass}><RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Actualizar</button>
            </div>

            <div role="tablist" className="flex gap-1 p-1 mb-2 rounded-2xl bg-calm-sand max-w-sm">
              {[{ id: "local", label: `App · ${members.length}` }, { id: "breeze", label: "Breeze ChMS" }].map(tb => (
                <button key={tb.id} role="tab" aria-selected={activeTab === tb.id} onClick={() => setActiveTab(tb.id)}
                  className={`flex-1 min-h-11 rounded-xl font-body text-sm font-medium transition-colors ${activeTab === tb.id ? "bg-calm-paper text-calm-ink shadow-sm" : "text-calm-muted"}`}>{tb.label}</button>
              ))}
            </div>
            {lastSync && <p className="font-body text-xs text-calm-muted mb-6">Última sincronización: {new Date(lastSync).toLocaleString()}</p>}

            <div className="embedded-space">
              {loading ? <p role="status" className="font-body text-sm text-calm-muted py-10 text-center">Cargando personas…</p>
                : activeTab === "local" ? <><CrmStatsBar summary={engagementData?.summary} /><PeopleTable members={members} onSelectPerson={setSelectedPerson} engagementMap={engagementMap} /></>
                : <BreezePeopleTab />}
            </div>
          </>
        )}
      </div>
      {selectedPerson && <PersonDetailPanel person={selectedPerson} onClose={() => setSelectedPerson(null)} engagementData={engagementMap[selectedPerson.email]} />}
    </SpaceFrame>
  );
}