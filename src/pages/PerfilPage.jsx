import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { User, Mail, LogOut, Award, Star, Zap, BellRing, Settings, Shield, Camera, Edit2, Users, Plus, X, AlertTriangle, Bookmark, BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function PerfilPage() {
  const navigate = useNavigate();
  const { user, logout, checkAppState } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(user?.profile_name || user?.full_name || "");
  
  const [family, setFamily] = useState([]);
  const [showAddKid, setShowAddKid] = useState(false);
  const [kidForm, setKidForm] = useState({ name: "", allergies: "", avatar_url: "" });
  const [savingKid, setSavingKid] = useState(false);
  const [misFavoritos, setMisFavoritos] = useState([]);

  useEffect(() => {
    if (user) {
      base44.entities.MiembroFamilia.filter({ adult_email: user.email }).then(data => setFamily(data)).catch(() => {});
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }).then(setMisFavoritos).catch(() => {});
    }
  }, [user]);

  const handleAddKid = async () => {
    if (!kidForm.name) return;
    setSavingKid(true);
    try {
      const newKid = await base44.entities.MiembroFamilia.create({
        ...kidForm,
        adult_email: user.email
      });
      setFamily([...family, newKid]);
      setShowAddKid(false);
      setKidForm({ name: "", allergies: "", avatar_url: "" });
      alert("Miembro añadido exitosamente.");
    } catch(e) {
      alert("Error al añadir miembro.");
    }
    setSavingKid(false);
  };

  const handleRemoveKid = async (id) => {
    if(!confirm("¿Eliminar este miembro?")) return;
    try {
      await base44.entities.MiembroFamilia.delete(id);
      setFamily(family.filter(f => f.id !== id));
    } catch(e) {}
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
      console.error(err);
      alert("Error subiendo imagen.");
    }
    setUploading(false);
  };

  const handleNameSave = async () => {
    if (!newName.trim()) return;
    await base44.auth.updateMe({ profile_name: newName });
    await checkAppState();
    setEditingName(false);
  };

  const getNextLevel = (points) => {
    if (points >= 1000) return "Líder Espiritual";
    if (points >= 500) return "Discipulador";
    if (points >= 200) return "Miembro Activo";
    return "Creyente";
  };

  const getProgress = (points) => {
    if (points >= 1000) return 100;
    if (points >= 500) return ((points - 500) / 500) * 100;
    if (points >= 200) return ((points - 200) / 300) * 100;
    return (points / 200) * 100;
  };

  const points = user?.points || 0;
  const level = user?.level || getNextLevel(points);
  const progress = getProgress(points);

  const requestPushPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          base44.auth.updateMe({ push_enabled: true });
          alert("Notificaciones Push activadas exitosamente.");
        }
      });
    } else {
      alert("Tu navegador no soporta notificaciones push.");
    }
  };

  const togglePref = async (key) => {
    const val = !(user?.[key] ?? true);
    await base44.auth.updateMe({ [key]: val });
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">PERFIL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Mi Perfil</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[600px] mx-auto">
        {user ? (
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-ndfm-gold/40 to-ndfm-gold/5 flex items-center justify-center mx-auto mb-6 border-2 border-ndfm-gold/30 relative group">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="Perfil" className="w-full h-full object-cover rounded-full" />
              ) : (
                <User size={40} className="text-ndfm-gold" />
              )}
              <label className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                {uploading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Camera size={20} className="text-white mb-1" />}
                <span className="text-[9px] text-white font-sans uppercase">Cambiar</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
              <div className="absolute -bottom-2 -right-2 bg-ndfm-dark border border-ndfm-gold/50 rounded-full p-2 shadow-lg">
                <Award size={16} className="text-ndfm-gold" />
              </div>
            </div>

            {/* QR Code Section - Unified with Check-in */}
            <div className="bg-ndfm-dark/50 border border-white/5 rounded-2xl p-6 mb-8 text-center shadow-lg">
              <h3 className="font-serif font-bold text-white text-[16px] mb-2">Código Personal (Check-In)</h3>
              <p className="font-sans text-[12px] text-white/50 mb-4">Muestra este código al llegar a NDFM para registrar tu asistencia o la de toda tu familia de forma automática.</p>
              <div className="inline-block p-3 bg-white rounded-xl shadow-[0_0_20px_rgba(209,171,92,0.15)] hover:scale-105 transition-transform cursor-pointer border border-[#E0D6C2]">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`${window.location.origin}/checkin?adult_email=${user.email}`)}`} 
                  alt="Tu Código QR de Check-In"
                  className="w-[130px] h-[130px] mix-blend-multiply"
                />
              </div>
              <p className="font-sans text-[10px] text-ndfm-gold uppercase tracking-widest mt-4 font-bold">Titular: {user.full_name}</p>
            </div>
            
            <div className="flex items-center justify-center gap-3 mb-1">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input value={newName} onChange={e => setNewName(e.target.value)} className="bg-white/10 border border-ndfm-gold/50 rounded px-3 py-1 text-white font-serif text-[18px] focus:outline-none text-center max-w-[200px]" autoFocus />
                  <button onClick={handleNameSave} className="bg-ndfm-gold text-ndfm-dark px-3 py-1 rounded text-[12px] font-sans font-bold">Guardar</button>
                </div>
              ) : (
                <>
                  <h2 className="font-serif font-black text-white text-[28px] text-center">{user.profile_name || user.full_name}</h2>
                  <button onClick={() => { setNewName(user.profile_name || user.full_name); setEditingName(true); }} className="text-white/40 hover:text-ndfm-gold transition-colors"><Edit2 size={16} /></button>
                </>
              )}
            </div>
            <div className="flex items-center justify-center gap-2 text-white/50 font-sans text-[13px] mb-4">
              <Mail size={13} />{user.email}
            </div>
            <p className="text-center font-sans text-[11px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-4 py-1.5 rounded-full w-fit mx-auto mb-8 capitalize border border-ndfm-gold/20 shadow-[0_0_15px_rgba(209,171,92,0.15)]">
              {user.role || "Miembro"}
            </p>

            {user.role === 'admin' && (
              <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-2xl p-6 mb-8 text-center shadow-[0_0_20px_rgba(209,171,92,0.1)]">
                <Shield size={28} className="text-ndfm-gold mx-auto mb-3" />
                <h3 className="font-serif font-bold text-white text-[16px] mb-2">Panel de Administración</h3>
                <p className="font-sans text-[12px] text-white/60 mb-4">Accede a las métricas y reportes globales de la iglesia.</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button onClick={() => { navigate("/admin/reportes"); window.scrollTo(0,0); }} className="inline-block bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-2.5 rounded-full hover:bg-ndfm-gold-light transition-all w-full sm:w-auto">
                    Ver Reportes
                  </button>
                  <button onClick={() => { navigate("/admin/analisis"); window.scrollTo(0,0); }} className="inline-block bg-ndfm-surface border border-ndfm-gold/50 text-ndfm-gold font-sans font-bold text-[13px] px-6 py-2.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all w-full sm:w-auto">
                    Análisis Ministerial
                  </button>
                </div>
              </div>
            )}
            
            {/* Family & Check-In Kids Section */}
            <div className="bg-black/20 border border-white/5 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
                  <Users size={18} className="text-ndfm-gold" /> Mi Familia (Kids Check-In)
                </h3>
                <button onClick={() => setShowAddKid(true)} className="flex items-center gap-1 font-sans text-[11px] font-bold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition-colors text-white">
                  <Plus size={14} /> Añadir Menor
                </button>
              </div>
              <p className="font-sans text-[12px] text-white/50 mb-6">Añade a tus hijos para agilizar su registro y garantizar su seguridad en NDFM Kids.</p>
              
              {showAddKid && (
                <div className="bg-black/30 border border-ndfm-gold/30 rounded-xl p-5 mb-6">
                  <div className="flex items-center justify-between mb-4">
                     <h4 className="font-sans font-bold text-[13px] text-white">Registrar Menor</h4>
                     <button onClick={() => setShowAddKid(false)} className="text-white/40 hover:text-white"><X size={16}/></button>
                  </div>
                  <div className="space-y-3">
                    <input value={kidForm.name} onChange={e => setKidForm({...kidForm, name: e.target.value})} placeholder="Nombre completo del menor *" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                    <input value={kidForm.allergies} onChange={e => setKidForm({...kidForm, allergies: e.target.value})} placeholder="Alergias o condiciones médicas importantes" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                    <div>
                      <label className="block text-[11px] text-white/50 mb-2">Foto reciente (Seguridad)</label>
                      <input type="file" accept="image/*" onChange={async (e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        setSavingKid(true);
                        try {
                          const { file_url } = await base44.integrations.Core.UploadFile({ file });
                          setKidForm({...kidForm, avatar_url: file_url});
                        } catch (err) { alert("Error subiendo foto"); }
                        setSavingKid(false);
                      }} className="w-full text-[12px] text-white/70 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[11px] file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
                    </div>
                    {kidForm.avatar_url && <img src={kidForm.avatar_url} className="w-16 h-16 rounded-lg object-cover mt-2" />}
                    <button onClick={handleAddKid} disabled={!kidForm.name || savingKid} className="w-full py-2.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] rounded-lg mt-2 disabled:opacity-50 hover:bg-ndfm-gold-light transition-colors">
                      {savingKid ? "Guardando..." : "Guardar Registro"}
                    </button>
                  </div>
                </div>
              )}

              {family.length === 0 ? (
                <div className="text-center py-6 border-t border-white/5 border-dashed">
                   <p className="text-[12px] text-white/40">No tienes menores registrados.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {family.map(kid => (
                    <div key={kid.id} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-4 relative group">
                      <div className="w-12 h-12 rounded-full bg-ndfm-dark overflow-hidden shrink-0 border border-white/10">
                        {kid.avatar_url ? <img src={kid.avatar_url} className="w-full h-full object-cover" /> : <User size={20} className="m-auto mt-2.5 text-white/40" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-serif font-bold text-white text-[15px]">{kid.name}</h4>
                        {kid.allergies && <p className="font-sans text-[10px] text-red-400 mt-0.5 flex items-center gap-1"><AlertTriangle size={10}/> {kid.allergies}</p>}
                      </div>
                      <button onClick={() => handleRemoveKid(kid.id)} className="p-2 bg-red-500/10 text-red-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity absolute right-4">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dashboard de Crecimiento Espiritual */}
            <div className="bg-black/20 border border-white/5 rounded-[2rem] p-8 mb-8 mt-2 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Star size={120} />
              </div>
              <h3 className="font-serif font-black text-white text-[24px] mb-6 flex items-center gap-3 relative z-10">
                <Award className="text-ndfm-gold" size={28} /> Dashboard de Crecimiento
              </h3>

              <div className="grid sm:grid-cols-2 gap-6 mb-8 relative z-10">
                <div className="bg-ndfm-dark/50 border border-white/5 rounded-2xl p-5">
                  <p className="font-sans text-[10px] font-bold text-ndfm-gold tracking-wider uppercase mb-1">Nivel Actual</p>
                  <p className="font-serif font-bold text-white text-[20px] flex items-center gap-2">
                    <Star size={18} className="text-ndfm-gold fill-ndfm-gold" /> {level}
                  </p>
                  <div className="mt-4 relative h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-ndfm-gold/50 to-ndfm-gold rounded-full transition-all duration-1000" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-right font-sans text-[10px] text-white/40 mt-2">Próximo nivel en {Math.round(100 - progress)}%</p>
                </div>

                <div className="bg-ndfm-dark/50 border border-white/5 rounded-2xl p-5 flex flex-col justify-center items-center text-center">
                  <p className="font-sans text-[10px] font-bold text-white/40 tracking-wider uppercase mb-2">Puntos de Fe</p>
                  <p className="font-serif font-black text-ndfm-gold text-[36px] leading-none flex items-center justify-center gap-2">
                    {points} <Zap size={20} className="text-ndfm-gold fill-ndfm-gold/50" />
                  </p>
                  <p className="font-sans text-[11px] text-white/50 mt-2">Ranking de Iglesia: <strong className="text-white">Top 15%</strong></p>
                </div>
              </div>

            {/* Biblioteca Personal (Favoritos) */}
            <div className="bg-black/20 border border-white/5 rounded-[2rem] p-6 sm:p-8 mb-8 shadow-2xl">
              <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2 mb-4">
                <Bookmark className="text-ndfm-gold" size={18} /> Mi Biblioteca Personal
              </h3>
              <p className="font-sans text-[12px] text-white/50 mb-6">Tus devocionales y reflexiones guardadas para un acceso rápido.</p>
              
              {misFavoritos.length === 0 ? (
                <div className="text-center py-6 border-t border-white/5 border-dashed">
                   <p className="text-[12px] text-white/40">No tienes devocionales guardados.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {misFavoritos.map(fav => (
                    <div key={fav.id} onClick={() => { navigate(`/devocionales?id=${fav.devocional_id}`); window.scrollTo(0,0); }} className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 cursor-pointer transition-colors group flex items-start gap-3 shadow-lg">
                      <div className="w-8 h-8 rounded-lg bg-ndfm-gold/10 flex items-center justify-center shrink-0 border border-ndfm-gold/20">
                         <BookOpen size={14} className="text-ndfm-gold" />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-white text-[14px] leading-tight group-hover:text-ndfm-gold transition-colors line-clamp-2 mb-1">{fav.devocional_title}</h4>
                        <span className="text-[10px] text-ndfm-gold font-sans uppercase tracking-widest">Leer ahora →</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

              {/* Progress Bars for specific habits */}
              <div className="space-y-5 mb-8 relative z-10">
                <p className="font-sans text-[11px] font-bold text-white/50 tracking-wider uppercase mb-2">Hábitos Espirituales Semanales</p>
                
                <div>
                  <div className="flex justify-between font-sans text-[12px] mb-1">
                    <span className="text-white">Lectura Bíblica</span>
                    <span className="text-ndfm-gold font-bold">5/7 Capítulos</span>
                  </div>
                  <div className="relative h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div className="absolute top-0 left-0 bottom-0 bg-blue-400 rounded-full" style={{ width: '71%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-sans text-[12px] mb-1">
                    <span className="text-white">Asistencia a Grupos</span>
                    <span className="text-ndfm-gold font-bold">1/1 Asistencia</span>
                  </div>
                  <div className="relative h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div className="absolute top-0 left-0 bottom-0 bg-green-400 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>

              {/* Logros (Badges) */}
              <div className="border-t border-white/10 pt-6 relative z-10">
                <p className="font-sans text-[11px] font-bold text-white/50 tracking-wider uppercase mb-4 text-left">Insignias y Hitos Alcanzados</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className={`relative bg-gradient-to-b from-white/10 to-white/5 border ${points >= 0 ? 'border-ndfm-gold/40 shadow-[0_0_15px_rgba(209,171,92,0.15)]' : 'border-white/10 opacity-50'} rounded-2xl p-4 flex flex-col items-center text-center gap-2 overflow-hidden`}>
                    <div className="w-12 h-12 rounded-full bg-ndfm-dark border border-ndfm-gold/30 flex items-center justify-center text-2xl z-10 shadow-lg">🌱</div>
                    <span className="font-serif font-bold text-[13px] text-white z-10 leading-tight">Paso de Fe</span>
                    <span className="font-sans text-[9px] text-white/50 z-10 leading-tight">Inició la aventura</span>
                    <div className="absolute -top-4 -right-4 w-16 h-16 bg-ndfm-gold/10 rounded-full blur-xl" />
                  </div>
                  
                  <div className={`relative bg-gradient-to-b from-white/10 to-white/5 border ${points >= 100 ? 'border-blue-400/40 shadow-[0_0_15px_rgba(96,165,250,0.15)]' : 'border-white/10 opacity-40 grayscale'} rounded-2xl p-4 flex flex-col items-center text-center gap-2 overflow-hidden transition-all duration-500`}>
                    <div className="w-12 h-12 rounded-full bg-ndfm-dark border border-blue-400/30 flex items-center justify-center text-2xl z-10 shadow-lg">📖</div>
                    <span className="font-serif font-bold text-[13px] text-white z-10 leading-tight">Lector Constante</span>
                    <span className="font-sans text-[9px] text-white/50 z-10 leading-tight">10 Capítulos leídos</span>
                    {points >= 100 && <div className="absolute -top-4 -right-4 w-16 h-16 bg-blue-400/20 rounded-full blur-xl" />}
                  </div>

                  <div className={`relative bg-gradient-to-b from-white/10 to-white/5 border ${points >= 300 ? 'border-orange-500/40 shadow-[0_0_15px_rgba(249,115,22,0.15)]' : 'border-white/10 opacity-40 grayscale'} rounded-2xl p-4 flex flex-col items-center text-center gap-2 overflow-hidden transition-all duration-500`}>
                    <div className="w-12 h-12 rounded-full bg-ndfm-dark border border-orange-500/30 flex items-center justify-center text-2xl z-10 shadow-lg">🤝</div>
                    <span className="font-serif font-bold text-[13px] text-white z-10 leading-tight">Mentor Activo</span>
                    <span className="font-sans text-[9px] text-white/50 z-10 leading-tight">Completó mentoría</span>
                    {points >= 300 && <div className="absolute -top-4 -right-4 w-16 h-16 bg-orange-500/20 rounded-full blur-xl" />}
                  </div>

                  <div className={`relative bg-gradient-to-b from-white/10 to-white/5 border ${points >= 1000 ? 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.25)]' : 'border-white/10 opacity-40 grayscale'} rounded-2xl p-4 flex flex-col items-center text-center gap-2 overflow-hidden transition-all duration-500`}>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-ndfm-gold to-purple-500 flex items-center justify-center text-2xl z-10 shadow-lg">👑</div>
                    <span className="font-serif font-bold text-[13px] text-white z-10 leading-tight">Hijo de Rey</span>
                    <span className="font-sans text-[9px] text-white/50 z-10 leading-tight">Alcanzó 1000 Puntos</span>
                    {points >= 1000 && <div className="absolute -top-4 -right-4 w-20 h-20 bg-purple-500/30 rounded-full blur-xl" />}
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="bg-black/20 border border-white/5 rounded-2xl p-6 mb-8 mt-2">
              <h3 className="font-serif font-bold text-white text-[16px] mb-4 flex items-center gap-2">
                <Settings size={16} className="text-ndfm-gold" /> Preferencias de Notificación
              </h3>
              
              <div className="space-y-4">
                {[
                  { id: "notif_eventos", label: "Nuevos Eventos" },
                  { id: "notif_mensajes", label: "Mensajes de Líderes" },
                  { id: "notif_grupos", label: "Cambios en Grupos Pequeños" }
                ].map(pref => {
                  const isChecked = user?.[pref.id] ?? true;
                  return (
                    <div key={pref.id} className="flex items-center justify-between">
                      <span className="font-sans text-[13px] text-white/70">{pref.label}</span>
                      <button 
                        onClick={() => togglePref(pref.id)}
                        className={`w-10 h-5 rounded-full relative transition-colors ${isChecked ? 'bg-ndfm-gold' : 'bg-white/10'}`}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${isChecked ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-white/10 mt-5 pt-5">
                <button 
                  onClick={requestPushPermission}
                  className="flex items-center justify-center gap-2 w-full bg-white/5 hover:bg-white/10 text-white font-sans text-[12px] py-3 rounded-xl transition-colors border border-white/10"
                >
                  <BellRing size={14} className={user?.push_enabled ? "text-green-400" : "text-white/50"} />
                  {user?.push_enabled ? "Notificaciones Push Activas" : "Activar Notificaciones Push"}
                </button>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 text-center flex flex-col items-center gap-4">
              {user.role !== 'admin' && (
                <button 
                  onClick={async () => {
                    await base44.functions.invoke("claimAdminRights", {});
                    alert("¡Ahora eres administrador! Recargando la página...");
                    window.location.reload();
                  }}
                  className="flex items-center justify-center gap-2 bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/50 hover:bg-ndfm-gold hover:text-ndfm-dark font-sans text-[13px] transition-colors mx-auto font-bold px-6 py-2.5 rounded-full"
                >
                  <Shield size={15} /> Obtener Permisos de Administrador (Test)
                </button>
              )}
              <button onClick={() => logout()} className="flex items-center justify-center gap-2 text-white/50 hover:text-red-400 font-sans text-[13px] transition-colors mx-auto font-bold bg-white/5 px-6 py-2.5 rounded-full hover:bg-white/10">
                <LogOut size={15} /> Cerrar sesión
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <User size={48} className="text-white/20 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px] mb-8 leading-relaxed max-w-[400px] mx-auto">
              Inicia sesión de forma segura utilizando tu correo, número de teléfono, o con un solo clic usando tu cuenta de Google o Apple.
            </p>
            <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[15px] px-10 py-4 rounded-full shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] active:scale-[0.98] transition-all">
              Iniciar Sesión
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}