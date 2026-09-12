import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole, isLeaderRole } from "@/lib/roles";
import { toast } from "sonner";
import { User, Mail, LogOut, Award, Star, Zap, Camera, Edit2, Users, Plus, X, Bookmark, BookOpen, MapPin, Calendar as CalendarIcon, Trash2, Download, Trophy, Settings, FileText, Share2 } from "lucide-react";
import UserBadgesDisplay from "../components/UserBadgesDisplay";
import GrowthRanking from "../components/GrowthRanking";
import LeaderboardSection from "../components/LeaderboardSection";
import { generateCertificate } from "@/utils/pdf";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import EventCheckinQR from "../components/profile/EventCheckinQR";
import RoleRequestPanel from "../components/profile/RoleRequestPanel";
import ProfileSettings from "../components/profile/ProfileSettings";
import DeleteAccountSection from "../components/profile/DeleteAccountSection";
import GrowthProgressBars from "../components/profile/GrowthProgressBars";
import ProfileSocialBar from "../components/profile/ProfileSocialBar";
import StudyInvitePanel from "../components/profile/StudyInvitePanel";
import InviteToStudyModal from "../components/profile/InviteToStudyModal";
import SquadPanel from "../components/profile/SquadPanel";
import SpiritualRadarChart from "../components/profile/SpiritualRadarChart";
import FaithRankBadge from "../components/profile/FaithRankBadge";
import QuickStatsBar from "../components/profile/QuickStatsBar";
import ProfileBanner from "../components/profile/ProfileBanner";
import LiveStatusBadge from "../components/profile/LiveStatusBadge";
import ProfileQuickActions from "../components/profile/ProfileQuickActions";
import GamifiedStatsGrid from "../components/profile/GamifiedStatsGrid";
import XpLevelBar from "../components/profile/XpLevelBar";
import BiblicalAchievements from "../components/profile/BiblicalAchievements";
import CelestialRewards from "../components/profile/CelestialRewards";
import DailyMissionsCard from "../components/profile/DailyMissionsCard";
import ActivityTimeline from "../components/profile/ActivityTimeline";
import StreakFlameWidget from "../components/profile/StreakFlameWidget";
import LeaderCommandPanel from "../components/profile/LeaderCommandPanel";
import CommunityWallFeed from "../components/profile/CommunityWallFeed";
import IntercessorSquads from "../components/profile/IntercessorSquads";
import NewsletterSignup from "../components/newsletter/NewsletterSignup";
import MembershipHistory from "../components/profile/MembershipHistory";
import ExploreModal from "../components/profile/ExploreModal";
import SpiritualJourney from "../components/profile/SpiritualJourney";
import AiInsightsPanel from "../components/insights/AiInsightsPanel";
import VolunteerShiftsCard from "../components/profile/VolunteerShiftsCard";
import AccountGate from "../components/shared/AccountGate";
import { motion } from "framer-motion";
import { useLanguage } from '@/context/LanguageContext';

export default function PerfilPage() {
  const navigate = useNavigate();
  const { user, logout, checkAppState } = useAuth();
  const { lang } = useLanguage();
  const isAdmin = isAdminRole(user);
  const isLeader = isLeaderRole(user);
  
  const [uploading, setUploading] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(user?.profile_name || user?.full_name || "");
  
  const [family, setFamily] = useState([]);
  const [showAddKid, setShowAddKid] = useState(false);
  const [kidForm, setKidForm] = useState({ name: "", allergies: "", avatar_url: "" });
  const [savingKid, setSavingKid] = useState(false);
  
  // Library data
  const [misFavoritos, setMisFavoritos] = useState([]); // Devocionales
  const [misEventos, setMisEventos] = useState([]);
  const [misVersos, setMisVersos] = useState([]);
  const [misNotas, setMisNotas] = useState([]);
  const [rutasCompletadas, setRutasCompletadas] = useState([]);
  
  // Conexión por Intereses
  const [talentoForm, setTalentoForm] = useState({ talents: "", availability: "", phone: "" });
  const [showTalentoForm, setShowTalentoForm] = useState(false);
  const [miTalento, setMiTalento] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showExplore, setShowExplore] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Parse saved verses synchronously (no API call)
    try {
      const savedV = user.bible_saved ? JSON.parse(user.bible_saved) : [];
      setMisVersos(savedV);
    } catch(e) {}

    // Batch all entity calls into a single Promise.all to avoid rate limiting
    Promise.all([
      base44.entities.MiembroFamilia.filter({ adult_email: user.email }, "-created_date", 50),
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }, "-created_date", 100),
      base44.entities.RegistroEvento.filter({ email: user.email }, "-created_date", 100),
      base44.entities.TalentoUsuario.filter({ user_email: user.email }, "-created_date", 1),
      base44.entities.RutaAprendizaje.list("-created_date", 50),
      base44.entities.RutaProgreso.filter({ user_email: user.email }, "-created_date", 100),
    ]).then(([familyData, favData, evtData, talentoData, allRutas, progresos]) => {
      setFamily(familyData);
      setMisFavoritos(favData);
      setMisEventos(evtData);
      if (talentoData.length > 0) setMiTalento(talentoData[0]);
      const completed = progresos.filter(p => {
        const ruta = allRutas.find(r => r.id === p.ruta_id);
        return ruta && p.completed_steps.length === ruta.steps.length;
      }).map(p => allRutas.find(r => r.id === p.ruta_id)).filter(Boolean);
      setRutasCompletadas(completed);
    }).catch(() => {});
  }, [user]);

  const handleAddKid = async () => {
    if (!kidForm.name) return;
    setSavingKid(true);
    try {
      const newKid = await base44.entities.MiembroFamilia.create({ ...kidForm, adult_email: user.email });
      setFamily([...family, newKid]);
      setShowAddKid(false);
      setKidForm({ name: "", allergies: "", avatar_url: "" });
      toast.success("Miembro añadido exitosamente.");
    } catch(e) {
      toast.error("No se pudo añadir el miembro.");
    }
    setSavingKid(false);
  };

  const handleRemoveKid = async (id) => {
    if(!confirm("¿Eliminar este miembro?")) return;
    try {
      await base44.entities.MiembroFamilia.delete(id);
      setFamily(family.filter(f => f.id !== id));
      toast.success("Miembro eliminado.");
    } catch(e) {
      toast.error("No se pudo eliminar el miembro.");
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.auth.updateMe({ avatar_url: file_url });
      await checkAppState();
    } catch (err) {
      toast.error("No se pudo subir la foto.");
    }
    setUploading(false);
  };

  const handleNameSave = async () => {
    if (!newName.trim()) return;
    try {
      await base44.auth.updateMe({ profile_name: newName });
      await checkAppState();
      setEditingName(false);
      toast.success("Nombre actualizado.");
    } catch (error) {
      toast.error("No se pudo actualizar el nombre.");
    }
  };
  
  const handleGuardarTalento = async () => {
    if(!talentoForm.talents) return;
    try {
      const payload = {
        user_email: user.email,
        user_name: user.full_name,
        talents: talentoForm.talents.split(",").map(t => t.trim()),
        availability: talentoForm.availability,
        phone: talentoForm.phone
      };
      if (miTalento) {
        const up = await base44.entities.TalentoUsuario.update(miTalento.id, payload);
        setMiTalento(up);
      } else {
        const nw = await base44.entities.TalentoUsuario.create(payload);
        setMiTalento(nw);
      }
      setShowTalentoForm(false);
      toast.success("Información guardada. ¡Gracias por querer servir!");
      try {
        await base44.functions.invoke("notifyInterestGroupLeaders", { talentoForm: payload });
      } catch(err) {
        console.warn("No se pudo notificar a los líderes de interés.");
      }
    } catch(e) {
      toast.error("No se pudo guardar tu información de servicio.");
    }
  };

  const streak = user?.streak || 0;

  const togglePref = async (key) => {
    const val = !(user?.[key] ?? true);
    try {
      await base44.auth.updateMe({ [key]: val });
      toast.success("Preferencia actualizada.");
    } catch (error) {
      toast.error("No se pudo actualizar la preferencia.");
    }
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      {/* Minimal top bar for desktop back button */}
      <div className="hidden lg:block bg-ndfm-deeper pt-24 pb-4 px-6">
        <div className="max-w-[1200px] mx-auto"><BackButton /></div>
      </div>
      <MobileHeader title="Mi Perfil" />

      {/* Explore NDFM Button — moved to after EventCheckinQR in left sidebar */}

      <div className="py-8 lg:py-16 px-4 lg:px-20 max-w-[1200px] mx-auto pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-16 overflow-x-hidden">
        {!user ? (
          <AccountGate
            title={lang === 'en' ? 'Create your NDFM profile' : 'Crea tu perfil NDFM'}
            message={lang === 'en' ? 'Sign in or create a free account to view your profile, spiritual progress, events, and more.' : 'Inicia sesión o crea una cuenta gratis para ver tu perfil, tu progreso espiritual, tus eventos y mucho más.'}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 w-full min-w-0">
            
            {/* Left Sidebar (User Info) — Gaming-Style Profile */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="lg:col-span-4 space-y-5 lg:space-y-6 min-w-0">
              {/* ═══ Profile Card — Gaming Lobby Style ═══ */}
              <div className="relative overflow-hidden rounded-[2rem] shadow-2xl border border-white/[0.06]">
                {/* Custom Banner */}
                <ProfileBanner />
                
                <div className="relative z-10 px-5 lg:px-7 pb-5 lg:pb-7 -mt-16 text-center">
                  {/* Avatar with glow ring */}
                  <div className="relative w-32 h-32 mx-auto mb-3">
                    <motion.div
                      animate={{ boxShadow: ["0 0 20px rgba(209,171,92,0.3)", "0 0 40px rgba(209,171,92,0.5)", "0 0 20px rgba(209,171,92,0.3)"] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                      className="absolute inset-0 rounded-3xl bg-gradient-to-br from-ndfm-gold via-amber-400 to-orange-500 p-[3px]"
                    >
                      <div className="w-full h-full rounded-3xl bg-[#1A1614] flex items-center justify-center overflow-hidden">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt="Perfil" className="w-full h-full object-cover rounded-3xl" />
                        ) : (
                          <User size={48} className="text-ndfm-gold" />
                        )}
                      </div>
                    </motion.div>
                    <label className="absolute -bottom-1 -right-1 w-9 h-9 bg-ndfm-gold rounded-full flex items-center justify-center cursor-pointer shadow-gold active:scale-95 transition-transform z-20" aria-label="Cambiar foto">
                      {uploading ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Camera size={15} className="text-ndfm-dark" />}
                      <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
                    </label>
                    {/* Level badge on avatar */}
                    <div className="absolute -top-1 -left-1 bg-gradient-to-br from-ndfm-gold to-amber-600 text-ndfm-dark font-sans text-[9px] font-black px-2.5 py-1 rounded-full shadow-gold z-20 flex items-center gap-1">
                      <Zap size={10} /> LV {Math.floor((user?.points || 0) / 100) + 1}
                    </div>
                  </div>

                  {/* Live Status */}
                  <div className="flex justify-center mb-3">
                    <LiveStatusBadge status="En Línea" />
                  </div>

                  {/* Streak badge */}
                  {(user?.streak || 0) > 0 && (
                    <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 px-3.5 py-1.5 rounded-full mb-3">
                      <span className="text-[14px]">🔥</span>
                      <span className="font-sans text-[11px] font-bold text-amber-300">{user.streak} días racha</span>
                    </div>
                  )}

                  {/* Name */}
                  <div className="flex items-center justify-center gap-2 mb-1">
                    {editingName ? (
                      <div className="flex items-center gap-2 flex-wrap justify-center">
                        <input value={newName} onChange={e => setNewName(e.target.value)} className="bg-white/10 border border-ndfm-gold/50 rounded-lg px-3 py-2 text-white font-serif text-[16px] focus:outline-none text-center w-full max-w-[200px]" autoFocus />
                        <button onClick={handleNameSave} className="bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-lg text-[12px] font-sans font-bold">Guardar</button>
                      </div>
                    ) : (
                      <>
                        <h2 className="font-serif font-black text-white text-[26px] leading-tight break-words">{user.profile_name || user.full_name}</h2>
                        <button onClick={() => { setNewName(user.profile_name || user.full_name); setEditingName(true); }} className="text-white/30 active:text-ndfm-gold p-1.5"><Edit2 size={14} /></button>
                      </>
                    )}
                  </div>
                  {/* Tagline / Bio */}
                  <p className="font-sans text-[12px] text-ndfm-gold/70 font-bold mb-1">
                    Level {Math.floor((user?.points || 0) / 100) + 1} • Kingdom Builder • NDFM
                  </p>
                  <div className="flex items-center justify-center gap-2 text-white/35 font-sans text-[10px] mb-4 break-all px-2">
                    <Mail size={10} className="shrink-0" /><span className="truncate">{user.email}</span>
                  </div>

                  {/* Role badge */}
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <p className={`inline-block font-sans text-[10px] font-bold px-4 py-1.5 rounded-full capitalize border ${
                      user.role === 'master_admin' ? 'text-amber-200 bg-gradient-to-r from-amber-500/20 to-rose-500/15 border-amber-500/30 shadow-[0_0_15px_rgba(234,179,8,0.2)]' :
                      user.role === 'admin' ? 'text-rose-300 bg-rose-500/15 border-rose-500/25 shadow-[0_0_12px_rgba(244,63,94,0.15)]' :
                      user.role === 'mentor' ? 'text-purple-300 bg-purple-500/15 border-purple-500/25' :
                      user.role === 'group_leader' ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/25' :
                      'text-ndfm-gold bg-ndfm-gold/10 border-ndfm-gold/20'
                    }`}>
                      {{ master_admin: '👑 Master Admin', admin: '⚡ Administrador', group_leader: '🛡️ Líder de Grupo', casa_vida_leader: '🏠 Líder Casa de Vida', mentor: '🎓 Mentor', pastoral_care: '💜 Cuidado Pastoral' }[user.role] || '✨ Miembro'}
                    </p>
                  </div>

                  {/* XP Level Bar */}
                  <XpLevelBar points={user?.points || user?.faith_points || 0} />

                  {/* Quick Action Bar — gaming style */}
                  <div className="mt-4">
                    <ProfileQuickActions
                      onLike={() => {}}
                      liked={false}
                      onFollow={() => {}}
                      following={false}
                      onShare={() => {
                        if (navigator.share) navigator.share({ title: `Perfil de ${user.full_name}`, url: window.location.href });
                        else { navigator.clipboard.writeText(window.location.href); toast.success("¡Enlace copiado!"); }
                      }}
                      isSelf={true}
                    />
                  </div>

                  {/* Social bar */}
                  <div className="mt-4">
                    <ProfileSocialBar profileUser={user} />
                  </div>

                  <EventCheckinQR user={user} />

                  {/* Explore NDFM Button */}
                  <button
                    onClick={() => setShowExplore(true)}
                    className="lg:hidden w-full mt-4 flex items-center justify-between px-5 py-3.5 rounded-2xl bg-gradient-to-r from-ndfm-gold/10 to-amber-500/5 border border-ndfm-gold/20 active:scale-[0.98] transition-transform"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-ndfm-gold/15 flex items-center justify-center">
                        <Zap size={16} className="text-ndfm-gold" />
                      </div>
                      <div className="text-left">
                        <p className="font-sans font-bold text-white text-[14px]">{lang === 'en' ? 'Explore NDFM' : 'Explorar NDFM'}</p>
                        <p className="font-sans text-[10px] text-white/35">{lang === 'en' ? 'All sections and tools' : 'Todas las secciones y herramientas'}</p>
                      </div>
                    </div>
                    <Settings size={16} className="text-ndfm-gold/50" />
                  </button>

                  {/* Quick links */}
                  <button onClick={() => navigate("/mis-envios")} className="w-full mt-4 flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-ndfm-gold/25 rounded-xl py-3 font-sans text-[12px] font-bold text-white/60 hover:text-ndfm-gold transition-all">
                    <FileText size={14} /> {lang === 'en' ? 'My Submissions and Registrations' : 'Mis Envíos y Registros'}
                  </button>
                  <button onClick={() => navigate("/shared-data")} className="w-full mt-2 flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-ndfm-gold/25 rounded-xl py-3 font-sans text-[12px] font-bold text-white/60 hover:text-ndfm-gold transition-all">
                    <Share2 size={14} /> Datos Compartidos
                  </button>
                </div>
              </div>

              {/* Streak Flame — visual streak tracker */}
              <StreakFlameWidget streak={user?.streak || 0} />

              {/* Volunteer Shifts */}
              <VolunteerShiftsCard />

              {/* Family */}
              <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-fuchsia-500/15 rounded-[2rem] p-5 shadow-[0_0_25px_rgba(217,70,239,0.06)]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
                    <Users size={18} className="text-fuchsia-400" /> Familia (Kids)
                  </h3>
                  <button onClick={() => setShowAddKid(true)} className="flex items-center gap-1 font-sans text-[11px] font-bold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full text-white"><Plus size={14} /> Añadir</button>
                </div>
                
                {showAddKid && (
                  <div className="bg-black/30 border border-ndfm-gold/30 rounded-xl p-4 mb-4">
                    <input value={kidForm.name} onChange={e => setKidForm({...kidForm, name: e.target.value})} placeholder="Nombre completo" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-sans text-[13px] mb-2" />
                    <input value={kidForm.allergies} onChange={e => setKidForm({...kidForm, allergies: e.target.value})} placeholder="Alergias" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-sans text-[13px] mb-2" />
                    <button onClick={handleAddKid} disabled={!kidForm.name} className="w-full py-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] rounded-lg mt-2">Guardar</button>
                  </div>
                )}
                <div className="space-y-3">
                  {family.length === 0 ? <p className="text-[12px] text-white/40 text-center py-2">Sin menores registrados.</p> : family.map(kid => (
                    <div key={kid.id} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3 relative group">
                      <div className="flex-1"><h4 className="font-serif font-bold text-white text-[14px]">{kid.name}</h4></div>
                      <button onClick={() => handleRemoveKid(kid.id)} className="p-2 text-red-400 active:bg-red-500/20 rounded-full" aria-label="Eliminar miembro"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>

            {/* Right Side (Dashboard) */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="lg:col-span-8 space-y-6 lg:space-y-8 min-w-0 overflow-hidden">
              
              {/* Leader Command Center — Gaming Style */}
              {isLeader && <LeaderCommandPanel user={user} />}

              {/* AI Personalized Suggestions */}
              <AiInsightsPanel />

              {/* Daily Missions — Quest System */}
              <DailyMissionsCard />

              {/* Gamified Stats Dashboard — Gaming Lobby Style */}
              <div className="bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border border-amber-500/15 rounded-[2rem] p-5 lg:p-6 shadow-[0_0_30px_rgba(234,179,8,0.06)]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-sans text-[11px] font-black text-amber-400 uppercase tracking-[3px] flex items-center gap-2">
                    <Zap size={16} className="text-amber-400" /> Stats Dashboard
                  </h3>
                  {isAdmin && (
                    <button onClick={() => navigate("/admin/centro")} className="flex items-center gap-1 bg-amber-500/15 border border-amber-500/25 text-amber-300 font-sans text-[9px] font-bold px-3 py-1.5 rounded-full hover:bg-amber-500/25 transition-all">
                      <Edit2 size={10} /> Editar
                    </button>
                  )}
                </div>
                <GamifiedStatsGrid user={user} />
              </div>

              {/* Biblical Achievements — Glowing Badges */}
              <BiblicalAchievements userEmail={user.email} />

              {/* Celestial Rewards */}
              <CelestialRewards user={user} />

              {/* Mi Camino Espiritual — Devocionales, Eventos, Voluntariado */}
              <SpiritualJourney user={user} />

              {/* Activity Timeline — Personal History */}
              <ActivityTimeline />

              {/* Community Wall — Social Feed with Biblical Reactions */}
              <CommunityWallFeed />

              {/* Intercession Squads — Joinable Groups with Chat */}
              <IntercessorSquads />

              {/* Squad Panel */}
              <SquadPanel />

              {/* Study Invitations */}
              <StudyInvitePanel />

              {/* Spiritual Growth Dashboard */}
              <SpiritualRadarChart user={user} />

              {/* Role Request Panel */}
              <RoleRequestPanel user={user} />

              {/* Growth Progress Bars with Levels */}
              <GrowthProgressBars user={user} />

              {/* Certificates */}
              {rutasCompletadas.length > 0 && (
                <div className="bg-gradient-to-br from-[#1E1920] via-[#1C1916] to-[#171411] border border-ndfm-gold/20 rounded-[2rem] p-6 shadow-[0_0_30px_rgba(209,171,92,0.1)]">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif font-bold text-[18px] flex items-center gap-2 text-white"><Award className="text-ndfm-gold" size={20}/> Mis Certificados</h3>
                    {isAdmin && (
                      <button onClick={() => navigate("/rutas")} className="flex items-center gap-1 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[9px] font-bold px-3 py-1.5 rounded-full hover:bg-ndfm-gold/25 transition-all">
                        <Edit2 size={10} /> Gestionar Rutas
                      </button>
                    )}
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    {rutasCompletadas.map(r => (
                      <div key={r.id} className="flex justify-between items-center bg-black/40 border border-ndfm-gold/20 rounded-xl p-4">
                        <p className="font-serif font-bold text-[14px] text-white line-clamp-1">{r.title}</p>
                        <button onClick={() => generateCertificate(user.profile_name || user.full_name, r.title)} className="p-2.5 bg-ndfm-gold text-ndfm-dark hover:bg-ndfm-gold-light rounded-full transition-colors">
                          <Download size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Biblioteca Grid */}
              <div className="grid md:grid-cols-2 gap-5">
                {/* Devocionales Guardados */}
                <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-sky-500/15 rounded-[2rem] p-5 shadow-[0_0_25px_rgba(14,165,233,0.06)]">
                  <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2"><Bookmark className="text-sky-400" size={18}/> Devocionales Guardados</h3>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                    {misFavoritos.length === 0 ? <p className="text-[12px] text-white/40">Sin devocionales guardados.</p> : misFavoritos.map((f, i) => {
                      const colors = ["border-sky-500/20 hover:border-sky-500/35", "border-indigo-500/20 hover:border-indigo-500/35", "border-purple-500/20 hover:border-purple-500/35", "border-teal-500/20 hover:border-teal-500/35"];
                      return (
                        <div key={f.id} onClick={() => navigate(`/devocionales?id=${f.devocional_id}`)} className={`bg-white/5 hover:bg-white/10 border ${colors[i % colors.length]} rounded-xl p-3 cursor-pointer transition-all flex items-center gap-3`}>
                          <BookOpen size={16} className="text-sky-400 shrink-0"/>
                          <p className="font-serif font-bold text-[14px] text-white line-clamp-1 flex-1">{f.devocional_title}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Versículos Guardados */}
                <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-amber-500/15 rounded-[2rem] p-5 shadow-[0_0_25px_rgba(234,179,8,0.06)]">
                  <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2"><Star className="text-amber-400" size={18}/> Versículos Guardados</h3>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                    {misVersos.length === 0 ? <p className="text-[12px] text-white/40">Sin versículos guardados.</p> : misVersos.map((v, i) => {
                      const colors = ["border-amber-500/20 hover:border-amber-500/35", "border-orange-500/20 hover:border-orange-500/35", "border-rose-500/20 hover:border-rose-500/35", "border-ndfm-gold/20 hover:border-ndfm-gold/35"];
                      return (
                        <div key={i} onClick={() => navigate(`/biblia?book=${v.bookId}&chapter=${v.chapter}`)} className={`bg-white/5 hover:bg-white/10 border ${colors[i % colors.length]} rounded-xl p-3 cursor-pointer transition-all`}>
                          <p className="font-sans text-[10px] text-amber-400 font-bold mb-1 uppercase tracking-wider">{v.bookName} {v.chapter}:{v.verseNum}</p>
                          <p className="font-serif text-[13px] text-white/80 line-clamp-2">"{v.text}"</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Eventos Registrados */}
              <div className="bg-gradient-to-br from-[#1E1920] to-[#1C1916] border border-emerald-500/15 rounded-[2rem] p-5 shadow-[0_0_25px_rgba(16,185,129,0.06)]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2"><CalendarIcon className="text-emerald-400" size={18}/> Mis Eventos</h3>
                  {isAdmin && (
                    <button onClick={() => navigate("/admin/planificador")} className="flex items-center gap-1 bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 font-sans text-[9px] font-bold px-3 py-1.5 rounded-full hover:bg-emerald-500/25 transition-all">
                      <Edit2 size={10} /> Gestionar
                    </button>
                  )}
                </div>
                {misEventos.length === 0 ? <p className="text-[12px] text-white/40">No te has registrado a ningún evento.</p> : (
                  <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                    {misEventos.map(e => (
                      <div key={e.id} className="min-w-[200px] bg-white/5 border border-white/10 rounded-xl p-4 shrink-0">
                        <MapPin size={16} className="text-ndfm-gold mb-2"/>
                        <h4 className="font-serif font-bold text-white text-[15px] mb-1 truncate">{e.evento}</h4>
                        <span className="font-sans text-[10px] bg-green-500/20 text-green-400 px-2 py-1 rounded">Registrado ({e.personas} pers.)</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Note: Badges now shown via BiblicalAchievements above */}

              {/* Growth Ranking + Leaderboard — combined gaming style */}
              <div className="bg-gradient-to-br from-[#1A1520] to-[#171411] border border-amber-500/15 rounded-[2rem] overflow-hidden shadow-[0_0_30px_rgba(234,179,8,0.08)]">
                <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/30 to-rose-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(234,179,8,0.2)]">
                      <Trophy size={18} className="text-amber-400" />
                    </div>
                    <div>
                      <h3 className="font-sans font-black text-white text-[15px]">Leaderboard</h3>
                      <p className="font-sans text-[9px] text-white/30">Ranking de crecimiento espiritual</p>
                    </div>
                  </div>
                  {isAdmin && (
                    <button onClick={() => navigate("/admin/crecimiento")} className="flex items-center gap-1 bg-amber-500/15 border border-amber-500/25 text-amber-300 font-sans text-[9px] font-bold px-3 py-1.5 rounded-full hover:bg-amber-500/25 transition-all">
                      <Edit2 size={10} /> Admin
                    </button>
                  )}
                </div>
                <div className="px-5 pb-5">
                  <GrowthRanking compact />
                </div>
              </div>

              {/* Conexión por Intereses */}
              <div className="bg-gradient-to-r from-ndfm-gold/10 via-amber-500/5 to-[#1E1B17] border border-ndfm-gold/20 rounded-[2rem] p-6 shadow-[0_0_30px_rgba(209,171,92,0.08)]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-white text-[20px] flex items-center gap-2"><Zap className="text-ndfm-gold" size={20}/> Conecta tus talentos!</h3>
                  <button onClick={() => { setTalentoForm(miTalento || { talents: "", availability: "", phone: "" }); setShowTalentoForm(true); }} className="font-sans font-bold text-[11px] bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-full hover:bg-ndfm-gold-light">Actualizar Mi Perfil de Servicio</button>
                </div>
                <p className="font-sans text-[13px] text-white/70 mb-4">Nuestros líderes buscan constantemente nuevos talentos (música, cocina, tecnología, enseñanza, etc.) para servir en el Reino.</p>
                {miTalento ? (
                  <div className="flex flex-wrap gap-2">
                    {miTalento.talents.map(t => <span key={t} className="bg-white/10 border border-white/20 text-white font-sans text-[12px] px-3 py-1 rounded-full">{t}</span>)}
                    <span className="bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/30 font-sans text-[12px] px-3 py-1 rounded-full">Dispo: {miTalento.availability}</span>
                  </div>
                ) : <p className="text-[12px] text-ndfm-gold font-bold italic">No has registrado tus talentos aún.</p>}
              </div>

              {/* Membership History — Purchases, Events, Donations */}
              <MembershipHistory />

              {/* Newsletter / Boletín de la Casa */}
              <NewsletterSignup />

              {/* Settings Section */}
              <ProfileSettings user={user} onTogglePref={togglePref} />

              {/* Admin Master Controls */}
              {isAdmin && (
                <div className="bg-gradient-to-br from-rose-500/8 to-[#1E1B17] border border-rose-500/15 rounded-[2rem] p-5 shadow-[0_0_25px_rgba(244,63,94,0.06)]">
                  <h3 className="font-sans text-[11px] font-black text-rose-400 uppercase tracking-[3px] mb-4 flex items-center gap-2">
                    <Settings size={14} /> Admin: Gestión Rápida
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label: "Usuarios", route: "/admin/centro", color: "from-ndfm-gold/20 to-amber-600/10 border-ndfm-gold/25 text-ndfm-gold" },
                      { label: "Devocionales", route: "/devocionales", color: "from-sky-500/20 to-cyan-500/10 border-sky-500/25 text-sky-300" },
                      { label: "Eventos", route: "/admin/planificador", color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/25 text-emerald-300" },
                      { label: "Badges", route: "/admin/centro", color: "from-purple-500/20 to-indigo-500/10 border-purple-500/25 text-purple-300" },
                      { label: "Retos", route: "/retos", color: "from-orange-500/20 to-red-500/10 border-orange-500/25 text-orange-300" },
                      { label: "Reportes", route: "/admin/reportes", color: "from-indigo-500/20 to-violet-500/10 border-indigo-500/25 text-indigo-300" },
                      { label: "Formularios", route: "/formularios", color: "from-fuchsia-500/20 to-pink-500/10 border-fuchsia-500/25 text-fuchsia-300" },
                      { label: "Encuestas", route: "/encuestas", color: "from-rose-500/20 to-pink-500/10 border-rose-500/25 text-rose-300" },
                    ].map(a => (
                      <button key={a.label} onClick={() => navigate(a.route)} className={`bg-gradient-to-br ${a.color} border rounded-xl px-3 py-2.5 font-sans text-[10px] font-bold hover:scale-[1.03] active:scale-[0.97] transition-all text-center`}>
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-8 space-y-5">
                <DeleteAccountSection />
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button onClick={() => logout()} className="flex items-center gap-2 text-white/50 hover:text-white font-sans text-[13px] font-bold bg-white/5 px-8 py-3 rounded-full hover:bg-white/10 transition-colors w-full sm:w-auto">
                    <LogOut size={15} /> {lang === 'en' ? 'Sign out securely' : 'Cerrar sesión segura'}
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </div>

      {/* Modal Talento */}
      {showTalentoForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowTalentoForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Mis Talentos y Dones</h3>
              <button onClick={() => setShowTalentoForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block font-sans text-[11px] text-white/50 mb-2">Tus habilidades (separadas por comas)</label>
                <input value={talentoForm.talents} onChange={e => setTalentoForm({...talentoForm, talents: e.target.value})} placeholder="Ej: Música, Fotografía, Cocina, Liderazgo..." className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-[11px] text-white/50 mb-2">Disponibilidad</label>
                  <Select value={talentoForm.availability} onValueChange={val => setTalentoForm({...talentoForm, availability: val})}>
                    <SelectTrigger className="w-full px-4 py-6 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] shadow-none">
                      <SelectValue placeholder="Selecciona..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Domingos">Solo Domingos</SelectItem>
                      <SelectItem value="Entre Semana">Entre Semana</SelectItem>
                      <SelectItem value="Flexible">Flexible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block font-sans text-[11px] text-white/50 mb-2">Teléfono de contacto</label>
                  <input value={talentoForm.phone} onChange={e => setTalentoForm({...talentoForm, phone: e.target.value})} placeholder="Ej: +1 234 567 890" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                </div>
              </div>
              <button onClick={handleGuardarTalento} className="w-full py-3.5 mt-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] hover:bg-ndfm-gold-light transition-colors">Guardar Perfil de Servicio</button>
            </div>
          </div>
        </div>
      )}

      {/* Invite to Study Modal */}
      <InviteToStudyModal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} />

      {/* Explore Modal */}
      {showExplore && <ExploreModal onClose={() => setShowExplore(false)} />}

      <Footer />
    </div>
  );
}