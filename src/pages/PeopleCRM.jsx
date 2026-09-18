import { useState, useEffect, useMemo } from "react";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { RefreshCw } from "lucide-react";
import PeopleTable from "../components/people/PeopleTable";
import PersonDetailPanel from "../components/people/PersonDetailPanel";
import CrmStatsBar from "../components/people/CrmStatsBar";

const ADMIN_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "pastoral_care"];

export default function PeopleCRM() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [engagementData, setEngagementData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const allowed = user && ADMIN_ROLES.includes(user.role);

  const loadData = async () => {
    setRefreshing(true);
    const [usersRes, engRes] = await Promise.allSettled([base44.entities.User.list("-created_date", 1000), base44.functions.invoke("computeEngagement", {})]);
    if (usersRes.status === "fulfilled") setMembers(usersRes.value);
    if (engRes.status === "fulfilled") setEngagementData(engRes.value.data);
    setLoading(false); setRefreshing(false);
  };

  useEffect(() => {
    if (!allowed) { setLoading(false); return; }
    loadData();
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
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <p className="font-body text-sm text-calm-muted">{members.length} miembros registrados</p>
              <button onClick={loadData} disabled={refreshing} className={actionClass}><RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Actualizar</button>
            </div>

            <div className="embedded-space">
              {loading ? <p role="status" className="font-body text-sm text-calm-muted py-10 text-center">Cargando personas…</p>
                : <><CrmStatsBar summary={engagementData?.summary} /><PeopleTable members={members} onSelectPerson={setSelectedPerson} engagementMap={engagementMap} /></>}
            </div>
          </>
        )}
      </div>
      {selectedPerson && <PersonDetailPanel person={selectedPerson} onClose={() => setSelectedPerson(null)} engagementData={engagementMap[selectedPerson.email]} />}
    </SpaceFrame>
  );
}