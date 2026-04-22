import { useState, useEffect, useMemo } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Users, Shield, RefreshCw } from "lucide-react";
import PeopleTable from "../components/people/PeopleTable";
import PersonDetailPanel from "../components/people/PersonDetailPanel";
import CrmStatsBar from "../components/people/CrmStatsBar";

export default function PeopleCRM() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [engagementData, setEngagementData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const ADMIN_ROLES = ["super_admin", "master_admin", "admin", "pastor", "lider", "pastoral_care"];

  const loadData = async () => {
    setRefreshing(true);
    const [usersRes, engRes] = await Promise.allSettled([
      base44.entities.User.list(),
      base44.functions.invoke("computeEngagement", {}),
    ]);
    if (usersRes.status === "fulfilled") setMembers(usersRes.value);
    if (engRes.status === "fulfilled") setEngagementData(engRes.value.data);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    if (user && ADMIN_ROLES.includes(user.role)) loadData();
    else setLoading(false);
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
          <button onClick={loadData} disabled={refreshing}
            className="flex items-center gap-2 bg-white/5 border border-white/10 text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/30 font-sans text-[11px] font-bold px-4 py-2 rounded-full transition-all">
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} /> Actualizar
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-white/20 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : (
          <>
            <CrmStatsBar summary={engagementData?.summary} />
            <PeopleTable members={members} onSelectPerson={setSelectedPerson} engagementMap={engagementMap} />
          </>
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