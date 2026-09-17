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

export default function MultiCampus() {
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
    setCampuses(all);
    setLoading(false);
  };

  useEffect(() => { loadCampuses(); }, []);

  // User's campus
  const myCampus = campuses.find(c => c.id === user?.campus_id);

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setJoining(true);
    // Security: Only match active campuses
    const match = campuses.find(c => c.code === joinCode.toUpperCase() && c.status === "active");
    if (match) {
      await base44.auth.updateMe({ campus_id: match.id });
      await base44.entities.Campus.update(match.id, { member_count: (match.member_count || 0) + 1 });
      alert(`¡Te uniste a ${match.name}!`);
      window.location.reload();
    } else {
      alert("Código no encontrado o campus no activo. Verifica e intenta de nuevo.");
    }
    setJoining(false);
  };

  const handleCreated = (campus) => {
    setCampuses([campus, ...campuses]);
    setShowCreate(false);
  };

  // Non-master admins only see their own campus
  const visibleCampuses = isMasterAdmin ? campuses : campuses.filter(c => c.id === user?.campus_id);

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Multi-Campus" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="multi-campus"
          icon={Building2}
          defaultTag="RED MULTISITIO"
          defaultTitle="Campus Awaken"
          defaultSubtitle="Gestión descentralizada por sede. Cada campus administra sus propios equipos, voluntarios y reportes."
          defaultImage="https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1600&q=80"
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-20 py-8 space-y-8">
        <MinistryDailyQuest ministryId="campus" questTitle="Conecta tu Campus" questDescription="Explora los datos de tu sede y colabora con otros campus" xpReward={20} />

        {/* Master Admin badge */}
        {isMasterAdmin && (
          <div className="bg-gradient-to-r from-amber-500/10 to-ndfm-gold/10 border border-ndfm-gold/30 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-ndfm-gold/20 flex items-center justify-center shrink-0">
              <Shield size={22} className="text-ndfm-gold" />
            </div>
            <div className="flex-1">
              <h3 className="font-sans font-bold text-ndfm-gold text-[14px]">Master Admin — Vista Global</h3>
              <p className="font-sans text-[12px] text-white/50">Tienes acceso a todos los campus y sus datos agregados.</p>
            </div>
            <button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold-light transition-all shrink-0">
              <Plus size={14} /> Nuevo Campus
            </button>
          </div>
        )}

        {/* Join Campus (if user has no campus) */}
        {!user?.campus_id && !isMasterAdmin && (
          <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-6 text-center">
            <Globe size={40} className="text-white/15 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-white text-[20px] mb-2">Únete a tu Campus</h3>
            <p className="font-sans text-[13px] text-white/40 mb-6">Ingresa el código de acceso que recibiste de tu pastor o líder.</p>
            <div className="flex items-center gap-3 max-w-[400px] mx-auto">
              <input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="CÓDIGO DE CAMPUS" maxLength={10} className="flex-1 px-4 py-3 bg-black/30 border border-white/15 rounded-xl text-white font-sans text-[14px] font-bold text-center tracking-[3px] uppercase focus:border-ndfm-gold outline-none placeholder:tracking-normal placeholder:text-[12px]" />
              <button onClick={handleJoin} disabled={joining} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-xl hover:bg-ndfm-gold-light transition-all disabled:opacity-50">
                {joining ? "..." : "Unirme"}
              </button>
            </div>
          </div>
        )}

        {/* My campus info for regular users */}
        {myCampus && !isMasterAdmin && (
          <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center overflow-hidden">
                {myCampus.logo_url ? <img src={myCampus.logo_url} className="w-full h-full object-cover" /> : <Building2 size={16} className="text-ndfm-gold" />}
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[18px]">{myCampus.name}</h3>
                <p className="font-sans text-[11px] text-white/40">{myCampus.city}, {myCampus.state}</p>
              </div>
              <span className="ml-auto font-sans text-[9px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-3 py-1 rounded-full">MI CAMPUS</span>
            </div>
            {isLeader && <CampusDashboard campus={myCampus} onBack={() => {}} isMasterAdmin={false} />}
          </div>
        )}

        {/* Create form (Master admin only) */}
        {showCreate && isMasterAdmin && <CampusCreateForm onCreated={handleCreated} />}

        {/* Selected campus detail */}
        {selectedCampus ? (
          <CampusDashboard campus={selectedCampus} onBack={() => setSelectedCampus(null)} isMasterAdmin={isMasterAdmin} />
        ) : (
          <>
            {/* Master view for master admins */}
            {isMasterAdmin && !loading && (
              <CampusMasterView
                campuses={campuses}
                onSelectCampus={setSelectedCampus}
                onCampusDeleted={(id) => setCampuses(prev => prev.filter(c => c.id !== id))}
                onCampusUpdated={(updated) => setCampuses(prev => prev.map(c => c.id === updated.id ? updated : c))}
              />
            )}
          </>
        )}

        {loading && (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        )}

        {/* Data isolation notice */}
        <div className="bg-black/20 border border-white/5 rounded-xl p-4 flex items-start gap-3">
          <Lock size={16} className="text-white/20 mt-0.5 shrink-0" />
          <p className="font-sans text-[11px] text-white/30 leading-relaxed">
            Los datos de cada campus están aislados. Los líderes solo pueden ver y gestionar su propio campus. 
            Solo los Master Admins tienen acceso a la vista global agregada de todos los campus.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}