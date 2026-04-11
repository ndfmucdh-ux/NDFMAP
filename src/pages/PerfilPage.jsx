import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import { useAuth } from "@/lib/AuthContext";
import { User, Mail, LogOut, Award, Star, Zap, BellRing, Settings, Shield, Camera, Edit2, Users, Plus, X, AlertTriangle, Bookmark, BookOpen, MapPin, Calendar as CalendarIcon, MessageSquare, Trash2, Download, Trophy } from "lucide-react";
import UserBadgesDisplay from "../components/UserBadgesDisplay";
import GrowthRanking from "../components/GrowthRanking";
import { generateCertificate } from "@/utils/pdf";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function PerfilPage() {
  const navigate = useNavigate();
  const { user, logout, checkAppState } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isLeader = user?.role === 'leader' || isAdmin;
  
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

  useEffect(() => {
    if (user) {
      base44.entities.MiembroFamilia.filter({ adult_email: user.email }).then(setFamily).catch(() => {});
      base44.entities.DevocionalFavorito.filter({ user_email: user.email }).then(setMisFavoritos).catch(() => {});
      base44.entities.RegistroEvento.filter({ email: user.email }).then(setMisEventos).catch(() => {});
      base44.entities.NotaBiblica.filter({ user_email: user.email }).then(setMisNotas).catch(() => {});
      
      base44.entities.TalentoUsuario.filter({ user_email: user.email }).then(data => {
        if(data.length > 0) setMiTalento(data[0]);
      }).catch(() => {});
      
      try {
        const savedV = user.bible_saved ? JSON.parse(user.bible_saved) : [];
        setMisVersos(savedV);
      } catch(e) {}
      
      base44.entities.RutaAprendizaje.list().then(allRutas => {
        base44.entities.RutaProgreso.filter({ user_email: user.email }).then(progresos => {
          const completed = progresos.filter(p => {
            const ruta = allRutas.find(r => r.id === p.ruta_id);
            return ruta && p.completed_steps.length === ruta.steps.length;
          }).map(p => allRutas.find(r => r.id === p.ruta_id));
          setRutasCompletadas(completed);
        });
      });
    }
  }, [user]);

  const handleAddKid = async () => {
    if (!kidForm.name) return;
    setSavingKid(true);
    try {
      const newKid = await base44.entities.MiembroFamilia.create({ ...kidForm, adult_email: user.email });
      setFamily([...family, newKid]);
      setShowAddKid(false);
      setKidForm({ name: "", allergies: "", avatar_url: "" });
      alert("Miembro añadido exitosamente.");
    } catch(e) {}
    setSavingKid(false);
  };

  const handleRemoveKid = async (id) => {
    if(!confirm("¿Eliminar este miembro?")) return;
    try { await base44.entities.MiembroFamilia.delete(id); setFamily(family.filter(f => f.id !== id)); } catch(e) {}
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.auth.updateMe({ avatar_url: file_url });
      await checkAppState();
    } catch (err) {}
    setUploading(false);
  };

  const handleNameSave = async () => {
    if (!newName.trim()) return;
    await base44.auth.updateMe({ profile_name: newName });
    await checkAppState();
    setEditingName(false);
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
      alert("Información guardada. ¡Gracias por querer servir!");
      try {
        await base44.functions.invoke("notifyInterestGroupLeaders", { talentoForm: payload });
      } catch(err) {}
    } catch(e) {}
  };

  const points = user?.points || 0;
  const streak = user?.streak || 0;

  const togglePref = async (key) => {
    const val = !(user?.[key] ?? true);
    await base44.auth.updateMe({ [key]: val });
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto hidden lg:block">
          <BackButton />
        </div>
        <MobileHeader title="Mi Perfil" />
        <div className="max-w-[680px] mx-auto">
          <div className="mt-8 lg:mt-8 mt-4">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">PERFIL</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Mi Perfil</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto" />
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        {user ? (
          <div className="grid lg:grid-cols-12 gap-8">
            
            {/* Left Sidebar (User Info) */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-2xl text-center">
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
                <p className="text-center font-sans text-[11px] font-bold text-ndfm-gold bg-ndfm-gold/10 px-4 py-1.5 rounded-full w-fit mx-auto capitalize border border-ndfm-gold/20">
                  {user.role === 'admin' ? 'Administrador' : user.role === 'leader' ? 'Líder / Encargado' : 'Miembro'}
                </p>
                
                {/* QR Code */}
                <div className="mt-8 border-t border-white/10 pt-6">
                  <h3 className="font-serif font-bold text-white text-[16px] mb-2">Código Personal (Check-In)</h3>
                  <p className="font-sans text-[12px] text-white/50 mb-4">Usa este código al llegar a NDFM.</p>
                  <div className="inline-block p-3 bg-white rounded-xl shadow-[0_0_20px_rgba(209,171,92,0.15)] hover:scale-105 transition-transform cursor-pointer border border-[#E0D6C2]">
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`${window.location.origin}/checkin?adult_email=${user.email}`)}`} className="w-[120px] h-[120px] mix-blend-multiply" />
                  </div>
                </div>
              </div>

              {/* Family */}
              <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
                    <Users size={18} className="text-ndfm-gold" /> Familia (Kids)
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
                      <button onClick={() => handleRemoveKid(kid.id)} className="p-1.5 text-red-400 hover:bg-red-500/20 rounded-full opacity-0 group-hover:opacity-100"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Side (Dashboard) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Leader / Admin Panel */}
              {isLeader && (
                <div className="bg-gradient-to-r from-ndfm-gold/20 to-ndfm-dark border border-ndfm-gold/30 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-6 shadow-xl">
                  <Shield size={40} className="text-ndfm-gold shrink-0" />
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="font-serif font-bold text-white text-[20px] mb-1">Panel de Liderazgo</h3>
                    <p className="font-sans text-[13px] text-white/70 mb-4">Administra tu ministerio, revisa reportes y aprueba voluntarios.</p>
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                      {isAdmin && <button onClick={() => navigate("/admin/centro")} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-ndfm-gold-light">Centro de Comando</button>}
                      {isAdmin && <button onClick={() => navigate("/admin/reportes")} className="bg-white/10 border border-white/20 text-white font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-white/20">Métricas Globales</button>}
                      <button onClick={() => navigate("/panel-voluntarios")} className="bg-white/10 border border-white/20 text-white font-sans font-bold text-[12px] px-5 py-2.5 rounded-full hover:bg-white/20">Gestionar Voluntarios</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Growth Stats */}
              <div className="bg-black/20 border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5"><Star size={120} /></div>
                <h3 className="font-serif font-black text-white text-[22px] mb-6 flex items-center gap-3 relative z-10"><Award className="text-ndfm-gold" size={24} /> Dashboard de Crecimiento</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10 text-center">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <p className="font-sans text-[10px] font-bold text-white/40 uppercase mb-1">Puntos de Fe</p>
                    <p className="font-serif font-black text-ndfm-gold text-[24px]">{points}</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <p className="font-sans text-[10px] font-bold text-white/40 uppercase mb-1">Racha Devocional</p>
                    <p className="font-serif font-black text-orange-400 text-[24px]">{streak} <span className="text-[12px]">Días</span></p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <p className="font-sans text-[10px] font-bold text-white/40 uppercase mb-1">Cursos</p>
                    <p className="font-serif font-black text-white text-[24px]">{rutasCompletadas.length}</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <p className="font-sans text-[10px] font-bold text-white/40 uppercase mb-1">Nivel</p>
                    <p className="font-serif font-black text-ndfm-gold text-[16px] mt-1 line-clamp-1">{points > 500 ? "Discipulador" : "Creyente"}</p>
                  </div>
                </div>
              </div>

              {/* Certificates */}
              {rutasCompletadas.length > 0 && (
                <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-3xl p-8 shadow-xl">
                  <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2 text-white"><Award className="text-ndfm-gold" size={20}/> Mis Certificados (Rutas Completadas)</h3>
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
              <div className="grid md:grid-cols-2 gap-8">
                {/* Devocionales Guardados */}
                <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
                  <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2"><Bookmark className="text-ndfm-gold" size={18}/> Devocionales Guardados</h3>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                    {misFavoritos.length === 0 ? <p className="text-[12px] text-white/40">Sin devocionales guardados.</p> : misFavoritos.map(f => (
                      <div key={f.id} onClick={() => navigate(`/devocionales?id=${f.devocional_id}`)} className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 cursor-pointer transition-colors flex items-center gap-3">
                        <BookOpen size={16} className="text-ndfm-gold shrink-0"/>
                        <p className="font-serif font-bold text-[14px] text-white line-clamp-1 flex-1">{f.devocional_title}</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Versículos Guardados */}
                <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
                  <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2"><Star className="text-ndfm-gold" size={18}/> Versículos Guardados</h3>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                    {misVersos.length === 0 ? <p className="text-[12px] text-white/40">Sin versículos guardados.</p> : misVersos.map((v, i) => (
                      <div key={i} onClick={() => navigate(`/biblia?book=${v.bookId}&chapter=${v.chapter}`)} className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 cursor-pointer transition-colors">
                        <p className="font-sans text-[10px] text-ndfm-gold font-bold mb-1 uppercase tracking-wider">{v.bookName} {v.chapter}:{v.verseNum}</p>
                        <p className="font-serif text-[13px] text-white/80 line-clamp-2">"{v.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Eventos Registrados */}
              <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
                <h3 className="font-serif font-bold text-white text-[18px] mb-4 flex items-center gap-2"><CalendarIcon className="text-ndfm-gold" size={18}/> Mis Eventos</h3>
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

              {/* Badges Display */}
              {user && <UserBadgesDisplay userEmail={user.email} />}

              {/* Growth Ranking */}
              <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
                <h3 className="font-serif font-bold text-[18px] mb-4 flex items-center gap-2 text-white">
                  <Trophy size={18} className="text-ndfm-gold" /> Ranking de Crecimiento
                </h3>
                <GrowthRanking compact />
              </div>

              {/* Conexión por Intereses */}
              <div className="bg-ndfm-gold/10 border border-ndfm-gold/30 rounded-3xl p-8">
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

              {/* Notificaciones */}
              <div className="bg-black/20 border border-white/5 rounded-3xl p-8">
                <h3 className="font-serif font-bold text-white text-[18px] mb-6 flex items-center gap-2"><Settings size={18} className="text-ndfm-gold" /> Preferencias de Notificación</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { id: "notif_eventos", label: "Nuevos Eventos y Retiros" },
                    { id: "notif_mensajes", label: "Mensajes y Predicaciones" },
                    { id: "notif_devocionales", label: "Devocionales Diarios" },
                    { id: "notif_noticias", label: "Noticias y Anuncios" }
                  ].map(pref => {
                    const isChecked = user?.[pref.id] ?? true;
                    return (
                      <div key={pref.id} className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                        <span className="font-sans text-[12px] text-white/70">{pref.label}</span>
                        <button onClick={() => togglePref(pref.id)} className={`w-10 h-5 rounded-full relative transition-colors ${isChecked ? 'bg-ndfm-gold' : 'bg-white/10'}`}>
                          <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${isChecked ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 flex justify-center">
                  <button onClick={() => { if ('Notification' in window) { Notification.requestPermission().then(p => { if (p === 'granted') base44.auth.updateMe({ push_enabled: true }); }); } }} className="flex items-center gap-2 bg-ndfm-dark border border-white/20 text-white font-sans text-[12px] px-6 py-2.5 rounded-full hover:bg-white/5">
                    <BellRing size={14} className={user?.push_enabled ? "text-green-400" : "text-white/50"} /> {user?.push_enabled ? "Push Activas" : "Activar Notificaciones Push"}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
                <button onClick={() => logout()} className="flex items-center gap-2 text-white/50 hover:text-white font-sans text-[13px] font-bold bg-white/5 px-8 py-3 rounded-full hover:bg-white/10 transition-colors w-full sm:w-auto">
                  <LogOut size={15} /> Cerrar sesión segura
                </button>
                <button onClick={() => {
                  if(confirm("¿Estás seguro de que deseas eliminar tu cuenta permanentemente? Esta acción es irreversible y perderás todos tus datos.")) {
                    base44.functions.invoke("deleteMyAccount", {}).then(() => {
                      alert("Cuenta eliminada correctamente.");
                      logout();
                    }).catch(() => alert("Error al eliminar la cuenta."));
                  }
                }} className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 font-sans text-[13px] font-bold bg-red-500/10 px-8 py-3 rounded-full hover:bg-red-500/20 transition-colors w-full sm:w-auto mt-2 sm:mt-0">
                  <Trash2 size={15} /> Eliminar Cuenta
                </button>
              </div>

            </div>
          </div>
        ) : null}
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

      <Footer />
    </div>
  );
}