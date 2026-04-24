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

export default function MultiSiteFCD() {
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
    setCampuses(all.filter(c => c.network === "fcd"));
    setLoading(false);
  };

  useEffect(() => { loadCampuses(); }, []);

  const myCampus = campuses.find(c => c.id === user?.campus_id);

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setJoining(true);
    // Security: Only match FCD-network campuses to prevent cross-network joining
    const match = campuses.find(c => c.code === joinCode.toUpperCase() && c.network === "fcd" && c.status === "active");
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

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="FCD Multi-Site" />

      {/* FCD-branded header with distinct purple/indigo color */}
      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/30 via-purple-900/20 to-ndfm-deeper" />
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <div className="relative z-10">
          <EditableHeader
            pageId="multi-site-fcd"
            icon={Building2}
            defaultTag="RED APOSTÓLICA FCD"
            defaultTitle="Multi-Site FCD"
            defaultSubtitle='Red Apostólica "El Diseño de Hijos del Padre" — 138 iglesias en 15 países. Gestión multi-campus con visión apostólica global.'
            defaultImage="https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1600&q=80"
          />
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-8 space-y-8">
        <MinistryDailyQuest ministryId="fcd-multisite" questTitle="Conecta tu Campus FCD" questDescription="Explora la red apostólica global del Diseño de Hijos del Padre" xpReward={20} />

        {isMasterAdmin && (
          <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
              <Shield size={22} className="text-indigo-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-sans font-bold text-indigo-400 text-[14px]">Master Admin — Red FCD</h3>
              <p className="font-sans text-[12px] text-white/50">Acceso global a todos los campus de la Red Apostólica FCD.</p>
            </div>
            <button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2 bg-indigo-500 text-white font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-indigo-400 transition-all shrink-0">
              <Plus size={14} /> Nuevo Campus
            </button>
          </div>
        )}

        {!user?.campus_id && !isMasterAdmin && (
          <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6 text-center">
            <Globe size={40} className="text-white/15 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-white text-[20px] mb-2">Únete a tu Campus FCD</h3>
            <p className="font-sans text-[13px] text-white/40 mb-6">Ingresa el código de acceso de tu campus en la Red FCD.</p>
            <div className="flex items-center gap-3 max-w-[400px] mx-auto">
              <input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="CÓDIGO" maxLength={10} className="flex-1 px-4 py-3 bg-black/30 border border-white/15 rounded-xl text-white font-sans text-[14px] font-bold text-center tracking-[3px] uppercase focus:border-indigo-400 outline-none" />
              <button onClick={handleJoin} disabled={joining} className="bg-indigo-500 text-white font-sans font-bold text-[13px] px-6 py-3 rounded-xl hover:bg-indigo-400 transition-all disabled:opacity-50">
                {joining ? "..." : "Unirme"}
              </button>
            </div>
          </div>
        )}

        {myCampus && !isMasterAdmin && (
          <div className="bg-ndfm-surface border border-indigo-500/15 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center overflow-hidden">
                {myCampus.logo_url ? <img src={myCampus.logo_url} className="w-full h-full object-cover" /> : <Building2 size={16} className="text-indigo-400" />}
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[18px]">{myCampus.name}</h3>
                <p className="font-sans text-[11px] text-white/40">{myCampus.city}, {myCampus.state}</p>
              </div>
              <span className="ml-auto font-sans text-[9px] font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full">MI CAMPUS</span>
            </div>
            {isLeader && <CampusDashboard campus={myCampus} onBack={() => {}} isMasterAdmin={false} />}
          </div>
        )}

        {showCreate && isMasterAdmin && <CampusCreateForm onCreated={(c) => { setCampuses([{...c, network: "fcd"}, ...campuses]); setShowCreate(false); }} />}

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

        {loading && <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin" /></div>}

        <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-4 flex items-start gap-3">
          <Lock size={16} className="text-indigo-400/30 mt-0.5 shrink-0" />
          <p className="font-sans text-[11px] text-white/30 leading-relaxed">
            Red Apostólica FCD — "El Diseño de Hijos del Padre" · 138 iglesias en 15 países · Los datos de cada campus están aislados.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}