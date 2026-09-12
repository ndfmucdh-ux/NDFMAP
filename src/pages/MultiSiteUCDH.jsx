import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Building2, Plus, Shield, Globe, Lock } from "lucide-react";
import CampusMasterView from "../components/campus/CampusMasterView";
import CampusDashboard from "../components/campus/CampusDashboard";
import CampusCreateForm from "../components/campus/CampusCreateForm";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

import { SUPER_ADMIN_EMAILS } from "@/lib/roles";

export default function MultiSiteUCDH() {
  const { user } = useAuth();
  const isMasterAdmin = user?.role === 'master_admin' || user?.role === 'super_admin' || SUPER_ADMIN_EMAILS.includes(user?.email);
  const isLeader = ['master_admin', 'super_admin', 'admin', 'pastor', 'lider'].includes(user?.role);
  const [campuses, setCampuses] = useState([]);
  const [selectedCampus, setSelectedCampus] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);

  const loadCampuses = async () => {
    setLoading(true);
    const all = await base44.entities.Campus.list("-created_date", 100);
    // Keep the established internal network key so all existing campus records remain connected.
    setCampuses(all.filter(c => !c.network || c.network === "ucdh"));
    setLoading(false);
  };

  useEffect(() => { loadCampuses(); }, []);

  const myCampus = campuses.find(c => c.id === user?.campus_id);

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setJoining(true);
    // Security: match only campuses stored under Awaken's established internal network key.
    const match = campuses.find(c => c.code === joinCode.toUpperCase() && (!c.network || c.network === "ucdh") && c.status === "active");
    if (match) {
      await base44.auth.updateMe({ campus_id: match.id });
      await base44.entities.Campus.update(match.id, { member_count: (match.member_count || 0) + 1 });
      alert(`¡Te uniste a ${match.name}!`);
      window.location.reload();
    } else {
      alert("Código no encontrado o campus no activo.");
    }
    setJoining(false);
  };

  const visibleCampuses = isMasterAdmin ? campuses : campuses.filter(c => c.id === user?.campus_id);

  return (
    <div className="calm-space embedded-space min-h-screen">
      <Nav />
      <MobileHeader title="Awaken Campuses" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="multi-site-ucdh"
          icon={Building2}
          defaultTag="AWAKEN APOSTOLIC NETWORK"
          defaultTitle="Campus Awaken"
          defaultSubtitle="Una red apostólica conectada por visión, paternidad espiritual y misión."
          defaultImage="https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1600&q=80"
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-8 space-y-8">
        <MinistryDailyQuest ministryId="ucdh-multisite" questTitle="Conecta tu Campus Awaken" questDescription="Explora los datos de tu sede en Awaken Apostolic Network" xpReward={20} />

        {isMasterAdmin && (
          <div className="bg-gradient-to-r from-sky-500/10 to-cyan-500/10 border border-sky-500/30 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
              <Shield size={22} className="text-sky-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-sans font-bold text-sky-400 text-[14px]">Administración de Awaken</h3>
              <p className="font-sans text-[12px] text-white/50">Acceso a todos los campus de Awaken Apostolic Network.</p>
            </div>
            <button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2 bg-sky-500 text-white font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-sky-400 transition-all shrink-0">
              <Plus size={14} /> Nuevo Campus
            </button>
          </div>
        )}

        {!user?.campus_id && !isMasterAdmin && (
          <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6 text-center">
            <Globe size={40} className="text-white/15 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-white text-[20px] mb-2">Únete a tu Campus</h3>
            <p className="font-sans text-[13px] text-white/40 mb-6">Ingresa el código de acceso de tu campus Awaken.</p>
            <div className="flex items-center gap-3 max-w-[400px] mx-auto">
              <input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="CÓDIGO" maxLength={10} className="flex-1 px-4 py-3 bg-black/30 border border-white/15 rounded-xl text-white font-sans text-[14px] font-bold text-center tracking-[3px] uppercase focus:border-sky-400 outline-none" />
              <button onClick={handleJoin} disabled={joining} className="bg-sky-500 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-xl hover:bg-sky-400 transition-all disabled:opacity-50">
                {joining ? "..." : "Unirme"}
              </button>
            </div>
          </div>
        )}

        {myCampus && !isMasterAdmin && (
          <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center overflow-hidden">
                {myCampus.logo_url ? <img src={myCampus.logo_url} className="w-full h-full object-cover" /> : <Building2 size={16} className="text-sky-400" />}
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[18px]">{myCampus.name}</h3>
                <p className="font-sans text-[11px] text-white/40">{myCampus.city}, {myCampus.state}</p>
              </div>
              <span className="ml-auto font-sans text-[9px] font-bold text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full">MI CAMPUS</span>
            </div>
            {isLeader && <CampusDashboard campus={myCampus} onBack={() => {}} isMasterAdmin={false} />}
          </div>
        )}

        {showCreate && isMasterAdmin && <CampusCreateForm onCreated={(c) => { setCampuses([{...c, network: "ucdh"}, ...campuses]); setShowCreate(false); }} />}

        {selectedCampus ? (
          <CampusDashboard campus={selectedCampus} onBack={() => setSelectedCampus(null)} isMasterAdmin={isMasterAdmin} />
        ) : (
          isMasterAdmin && !loading && (
            <CampusMasterView
              campuses={campuses}
              onSelectCampus={setSelectedCampus}
              onCampusDeleted={(id) => setCampuses(prev => prev.filter(c => c.id !== id))}
              onCampusUpdated={(updated) => setCampuses(prev => prev.map(c => c.id === updated.id ? updated : c))}
            />
          )
        )}

        {loading && <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" /></div>}

        <div className="bg-black/20 border border-white/5 rounded-xl p-4 flex items-start gap-3">
          <Lock size={16} className="text-white/20 mt-0.5 shrink-0" />
          <p className="font-sans text-[11px] text-white/30 leading-relaxed">
            Awaken Apostolic Network. Los datos de cada campus están aislados por seguridad.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}