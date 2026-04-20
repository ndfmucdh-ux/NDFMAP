import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Calendar, Clock, ShieldAlert, CheckCircle, Plus, Users, Search, Zap, Send, Loader2 } from "lucide-react";
import AiImageGenerator from "../components/AiImageGenerator";
import { base44 } from "@/api/base44Client";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const AREAS = ["Ujieres", "Media", "Alabanza", "SuperKids", "Seguridad", "Cafetería"];

export default function PanelVoluntarios() {
  const { user } = useAuth();
  const isLeader = user?.role === 'admin' || user?.role === 'leader';
  const [turnos, setTurnos] = useState([]);
  const [disponibles, setDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('team') ? 'directorio' : 'mis_turnos';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedTeam, setSelectedTeam] = useState(urlParams.get('team') || "Ujieres");
  
  // Admin form
  const [formAdmin, setFormAdmin] = useState({ area: "Ujieres", date: "", time: "", cantidad: 1 });
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [autoResult, setAutoResult] = useState(null);
  
  // Directory state
  const [teamMembers, setTeamMembers] = useState([]);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [memberForm, setMemberForm] = useState({ name: "", role: "", email: "", phone: "", image_url: "", team: selectedTeam });

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const [allTurnos, directory] = await Promise.all([
        base44.entities.TurnoVoluntario.list("-date", 100),
        base44.entities.User.list() // Auto sync with users who have a role or just creating a separate entity? 
        // Actually, let's use the users list, but we need specific team assignments. 
        // Let's create a custom 'EquipoVoluntario' entity or just filter users. 
        // For now, I'll assume we filter users by custom attributes if we had them. Let's use a specific entity to be robust.
      ]);
      setTurnos(allTurnos.filter(t => t.voluntario_email === user.email));
      setDisponibles(allTurnos.filter(t => t.status === "disponible" && t.voluntario_email !== user.email));
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);
  
  useEffect(() => {
    // Auto sync directory data for selected team
    const loadDirectory = async () => {
      try {
         const members = await base44.entities.EquipoMiembro.filter({ team: selectedTeam });
         setTeamMembers(members);
      } catch(e) {}
    };
    if (activeTab === 'directorio') loadDirectory();
  }, [activeTab, selectedTeam]);

  const handleAddMember = async () => {
    if (!memberForm.name) return;
    try {
      const newMember = await base44.entities.EquipoMiembro.create({
        team: selectedTeam,
        full_name: memberForm.name,
        role: memberForm.role || "Voluntario",
        email: memberForm.email,
        phone: memberForm.phone,
        avatar_url: memberForm.image_url
      });
      setTeamMembers([...teamMembers, newMember]);
      setShowMemberForm(false);
      setMemberForm({ name: "", role: "", email: "", phone: "", image_url: "", team: selectedTeam });
      alert('Miembro añadido y sincronizado con la base de datos.');
    } catch(e) {
      alert('Error añadiendo miembro.');
    }
  };

  const confirmarTurno = async (id) => {
    const updated = await base44.entities.TurnoVoluntario.update(id, { status: "confirmado" });
    setTurnos(prev => prev.map(t => t.id === id ? updated : t));
  };

  const apuntarseTurno = async (id) => {
    const updated = await base44.entities.TurnoVoluntario.update(id, { 
      status: "confirmado", 
      voluntario_email: user.email 
    });
    setDisponibles(prev => prev.filter(t => t.id !== id));
    setTurnos(prev => [updated, ...prev]);
    alert("¡Te has apuntado exitosamente a este turno!");
  };

  const crearTurnosAdmin = async () => {
    if(!formAdmin.date || !formAdmin.time || formAdmin.cantidad < 1) return alert("Rellena todos los campos.");
    try {
      const promesas = Array.from({ length: formAdmin.cantidad }).map(() => 
        base44.entities.TurnoVoluntario.create({
          area: formAdmin.area,
          date: formAdmin.date,
          time: formAdmin.time,
          status: "disponible",
          voluntario_email: ""
        })
      );
      await Promise.all(promesas);
      alert(`${formAdmin.cantidad} turnos de ${formAdmin.area} creados exitosamente.`);
      setFormAdmin({ area: "Ujieres", date: "", time: "", cantidad: 1 });
      loadData();
    } catch(e) {
      alert("Error al publicar los turnos.");
    }
  };

  const handleAutoAssign = async () => {
    setAutoAssigning(true);
    setAutoResult(null);
    try {
      const res = await base44.functions.invoke("autoAssignVolunteers", { notify: true });
      setAutoResult(res.data);
      if (res.data.assigned > 0) loadData();
    } catch(e) {
      alert("Error en auto-asignación: " + (e.message || "Error desconocido"));
    }
    setAutoAssigning(false);
  };

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
          <ShieldAlert size={48} className="text-ndfm-gold mx-auto mb-4" />
          <h2 className="font-serif font-bold text-white text-[22px] mb-3">Inicia Sesión</h2>
          <p className="font-sans text-[14px] text-white/60 mb-6">Debes iniciar sesión para ver tu panel de voluntariado.</p>
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
            Iniciar Sesión
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Panel de Voluntarios" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="panel-voluntarios"
          icon={Users}
          defaultTag="EQUIPO NDFM"
          defaultTitle="Panel de Voluntarios"
          defaultSubtitle="Únete a nuevos turnos de servicio y administra tus asignaciones actuales."
          defaultImage="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="panel-voluntarios"
          questTitle="Sirve con Gozo"
          questDescription="Confirma un turno o apúntate a un nuevo turno de servicio"
          xpReward={30}
        />
      </div>
      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="flex flex-wrap gap-3 mb-10 border-b border-white/10 pb-4">
          <button onClick={() => setActiveTab("mis_turnos")} className={`px-6 py-2.5 rounded-full font-sans text-[13px] font-bold transition-all ${activeTab === "mis_turnos" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/60 hover:text-white"}`}>
            Mis Turnos
          </button>
          <button onClick={() => setActiveTab("disponibles")} className={`px-6 py-2.5 rounded-full font-sans text-[13px] font-bold transition-all ${activeTab === "disponibles" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/60 hover:text-white"}`}>
            Turnos Disponibles <span className="ml-2 bg-ndfm-gold-deep/30 px-2 py-0.5 rounded-full">{disponibles.length}</span>
          </button>
          <button onClick={() => setActiveTab("directorio")} className={`px-6 py-2.5 rounded-full font-sans text-[13px] font-bold transition-all ${activeTab === "directorio" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/60 hover:text-white"}`}>
            Directorio de Equipos
          </button>
          {isLeader && (
            <button onClick={() => setActiveTab("admin")} className={`ml-auto px-6 py-2.5 rounded-full font-sans text-[13px] font-bold transition-all ${activeTab === "admin" ? "bg-white text-ndfm-dark" : "bg-white/10 text-white/80 hover:text-white"}`}>
              Administrar
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-ndfm-surface border border-white/10 rounded-3xl p-6 sticky top-24">
              <div className="w-16 h-16 rounded-full bg-ndfm-gold/20 flex items-center justify-center mb-4">
                <span className="font-serif font-black text-ndfm-gold text-[24px]">
                  {user.full_name?.charAt(0).toUpperCase() || "V"}
                </span>
              </div>
              <h3 className="font-serif font-bold text-white text-[18px] mb-1">{user.full_name}</h3>
              <p className="font-sans text-[12px] text-white/50 mb-6">{user.email}</p>
              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-sans text-[12px] text-white/40">Turnos Completados</span>
                  <span className="font-sans font-bold text-ndfm-gold">{turnos.filter(t => t.status === "completado").length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-sans text-[12px] text-white/40">Próximos Turnos</span>
                  <span className="font-sans font-bold text-white">{turnos.filter(t => t.status === "pendiente" || t.status === "confirmado").length}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-24 bg-white/5 rounded-2xl" />)}
              </div>
            ) : activeTab === "mis_turnos" ? (
              <div className="space-y-4">
                <h2 className="font-serif font-bold text-white text-[20px] mb-6">Mis Próximos Turnos</h2>
                {turnos.length === 0 ? (
                  <div className="bg-[#1C1916] border border-white/5 rounded-2xl p-10 text-center">
                    <Calendar size={40} className="text-white/20 mx-auto mb-4" />
                    <p className="font-serif text-[16px] text-white/40 mb-4">No tienes turnos asignados por el momento.</p>
                    <button onClick={() => setActiveTab("disponibles")} className="text-ndfm-gold font-sans font-bold text-[13px] hover:underline">Ver turnos disponibles →</button>
                  </div>
                ) : (
                  turnos.map(turno => (
                    <div key={turno.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`font-sans text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                            turno.status === 'confirmado' ? 'bg-green-500/10 text-green-400' :
                            turno.status === 'completado' ? 'bg-white/5 text-white/40' :
                            'bg-yellow-500/10 text-yellow-400'
                          }`}>
                            {turno.status}
                          </span>
                          <span className="font-sans font-bold text-ndfm-gold text-[14px]">{turno.area}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-3">
                          <div className="flex items-center gap-1.5 font-sans text-[13px] text-white/70">
                            <Calendar size={14} className="text-white/40" /> {turno.date}
                          </div>
                          <div className="flex items-center gap-1.5 font-sans text-[13px] text-white/70">
                            <Clock size={14} className="text-white/40" /> {turno.time}
                          </div>
                        </div>
                      </div>
                      {turno.status === "pendiente" && (
                        <button 
                          onClick={() => confirmarTurno(turno.id)}
                          className="flex items-center justify-center gap-2 bg-ndfm-gold/10 text-ndfm-gold border border-ndfm-gold/30 font-sans font-bold text-[12px] px-6 py-2.5 rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-all whitespace-nowrap"
                        >
                          <CheckCircle size={14} /> Confirmar Asistencia
                        </button>
                      )}
                      {turno.status === "confirmado" && (
                        <button 
                          onClick={async () => {
                            const updated = await base44.entities.TurnoVoluntario.update(turno.id, { status: "completado" });
                            setTurnos(prev => prev.map(t => t.id === turno.id ? updated : t));
                            await base44.auth.updateMe({ points: (user.points || 0) + 50 });
                            alert("¡Servicio registrado! Has ganado 50 Puntos de Fe por servir en la congregación.");
                          }}
                          className="flex items-center justify-center gap-2 bg-green-500/20 text-green-400 border border-green-500/30 font-sans font-bold text-[12px] px-6 py-2.5 rounded-full hover:bg-green-500 hover:text-white transition-all whitespace-nowrap"
                        >
                          <CheckCircle size={14} /> Registrar Servicio Terminado (+50 Pts)
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : activeTab === "disponibles" ? (
              <div className="space-y-4">
                <h2 className="font-serif font-bold text-white text-[20px] mb-6">Apuntarse a un Turno</h2>
                {disponibles.length === 0 ? (
                  <div className="bg-[#1C1916] border border-white/5 rounded-2xl p-10 text-center">
                    <Search size={40} className="text-white/20 mx-auto mb-4" />
                    <p className="font-serif text-[16px] text-white/40">No hay turnos disponibles en este momento. Vuelve pronto.</p>
                  </div>
                ) : (
                  disponibles.map(turno => (
                    <div key={turno.id} className="bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/50 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all group">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-blue-500/10 text-blue-400 font-sans text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            Abierto
                          </span>
                          <span className="font-sans font-bold text-white text-[14px]">{turno.area}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-3">
                          <div className="flex items-center gap-1.5 font-sans text-[13px] text-white/70">
                            <Calendar size={14} className="text-ndfm-gold" /> {turno.date}
                          </div>
                          <div className="flex items-center gap-1.5 font-sans text-[13px] text-white/70">
                            <Clock size={14} className="text-ndfm-gold" /> {turno.time}
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => apuntarseTurno(turno.id)}
                        className="flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full hover:bg-ndfm-gold-light transition-all whitespace-nowrap opacity-90 group-hover:opacity-100"
                      >
                        <Users size={16} /> Apuntarme
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : activeTab === "directorio" ? (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                  <div>
                    <h2 className="font-serif font-bold text-white text-[24px]">Directorio: {selectedTeam}</h2>
                    <p className="font-sans text-[13px] text-white/50 mt-1">Conoce a los miembros y líderes de este ministerio.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select value={selectedTeam} onChange={e => setSelectedTeam(e.target.value)} className="px-4 py-2 bg-black/30 border border-white/10 rounded-full text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold">
                      {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                    {isLeader && (
                      <button onClick={() => setShowMemberForm(true)} className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full transition-colors"><Plus size={18}/></button>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {teamMembers.map((m, i) => (
                    <div key={i} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5 flex items-center gap-4 hover:border-[rgba(209,171,92,0.4)] transition-colors group">
                      <div className="w-14 h-14 rounded-full bg-ndfm-gold/20 overflow-hidden shrink-0 border-2 border-ndfm-gold/30">
                        {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" alt={m.full_name} /> : <div className="w-full h-full flex items-center justify-center font-bold text-ndfm-gold">{m.full_name?.charAt(0) || 'M'}</div>}
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-white text-[16px] leading-tight group-hover:text-ndfm-gold transition-colors">{m.full_name}</h4>
                        <p className="font-sans text-[11px] text-ndfm-gold uppercase tracking-wider mb-1">{m.role === 'admin' ? 'Líder' : 'Voluntario'}</p>
                        <p className="font-sans text-[12px] text-white/50">{m.email}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {showMemberForm && (
                  <div className="bg-black/20 p-6 rounded-2xl border border-white/10 mt-6">
                    <h4 className="font-serif font-bold text-white text-[18px] mb-4">Añadir Miembro a {selectedTeam}</h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <input value={memberForm.name} onChange={e => setMemberForm({...memberForm, name: e.target.value})} placeholder="Nombre completo" className="w-full px-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      <input value={memberForm.role} onChange={e => setMemberForm({...memberForm, role: e.target.value})} placeholder="Rol (Ej: Coordinador, Apoyo)" className="w-full px-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      <input value={memberForm.email} onChange={e => setMemberForm({...memberForm, email: e.target.value})} placeholder="Email" className="w-full px-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      <input value={memberForm.phone} onChange={e => setMemberForm({...memberForm, phone: e.target.value})} placeholder="Teléfono" className="w-full px-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      
                      <div className="col-span-2">
                        <label className="block text-[11px] text-white/50 mb-2">Foto de Perfil (Opcional)</label>
                        <input type="file" accept="image/*" onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          try {
                            const { file_url } = await base44.integrations.Core.UploadFile({ file });
                            setMemberForm({...memberForm, image_url: file_url});
                          } catch(err) { alert("Error subiendo imagen"); }
                        }} className="w-full text-[12px] text-white/70 file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-[11px] file:font-bold file:bg-ndfm-gold/20 file:text-ndfm-gold cursor-pointer" />
                        <AiImageGenerator onImageGenerated={(url) => setMemberForm({...memberForm, image_url: url})} contextHint="professional portrait photo of a church volunteer team member" />
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setShowMemberForm(false)} className="flex-1 py-3 bg-white/10 text-white font-bold rounded-xl text-[13px]">Cancelar</button>
                      <button onClick={handleAddMember} className="flex-1 py-3 bg-ndfm-gold text-ndfm-dark font-bold rounded-xl text-[13px]">Guardar y Sincronizar</button>
                    </div>
                  </div>
                )}
              </div>
            ) : isLeader ? (
              <div className="space-y-6">
                <h2 className="font-serif font-bold text-white text-[20px] mb-4">Publicar Nuevos Turnos</h2>
                <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
                  <div className="space-y-4">
                    <div>
                      <label className="block font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-2">Ministerio / Área</label>
                      <select value={formAdmin.area} onChange={e => setFormAdmin({...formAdmin, area: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold">
                        {AREAS.map(a => <option key={a} value={a} className="bg-ndfm-dark">{a}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-2">Fecha</label>
                        <input type="date" value={formAdmin.date} onChange={e => setFormAdmin({...formAdmin, date: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      </div>
                      <div>
                        <label className="block font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-2">Hora</label>
                        <input type="time" value={formAdmin.time} onChange={e => setFormAdmin({...formAdmin, time: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                      </div>
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] font-bold text-white/50 uppercase tracking-wider mb-2">Cantidad de Voluntarios (Cupos)</label>
                      <input type="number" min="1" max="20" value={formAdmin.cantidad} onChange={e => setFormAdmin({...formAdmin, cantidad: parseInt(e.target.value) || 1})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                    </div>
                    
                    <button onClick={crearTurnosAdmin} className="w-full mt-4 flex items-center justify-center gap-2 bg-white text-ndfm-dark font-sans font-bold text-[14px] px-8 py-4 rounded-xl hover:bg-white/90 transition-all">
                      <Plus size={16} /> Publicar {formAdmin.cantidad} Turnos
                    </button>
                  </div>
                </div>

                {/* Auto-Assign by Skills */}
                <div className="bg-ndfm-surface border border-purple-500/20 rounded-3xl p-8">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
                      <Zap size={20} className="text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-white text-[18px]">Auto-Asignación Inteligente</h3>
                      <p className="font-sans text-[11px] text-white/40">Asigna automáticamente los turnos abiertos según los talentos registrados</p>
                    </div>
                  </div>
                  <p className="font-sans text-[12px] text-white/50 mb-4 leading-relaxed">
                    El sistema cruza los <strong className="text-ndfm-gold">talentos registrados</strong> de los miembros con las áreas de cada turno, 
                    considera la <strong className="text-ndfm-gold">carga actual</strong> de cada voluntario, y envía 
                    notificaciones por <strong className="text-ndfm-gold">email y Telegram</strong>.
                  </p>
                  {disponibles.length === 0 ? (
                    <p className="font-sans text-[12px] text-white/30 bg-white/3 rounded-xl py-4 text-center">No hay turnos abiertos para asignar</p>
                  ) : (
                    <button onClick={handleAutoAssign} disabled={autoAssigning}
                      className="w-full flex items-center justify-center gap-2 bg-purple-500 text-white font-sans font-bold text-[14px] px-8 py-4 rounded-xl hover:bg-purple-400 transition-all disabled:opacity-50">
                      {autoAssigning ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                      {autoAssigning ? "Procesando talentos..." : `Auto-Asignar ${disponibles.length} Turnos Abiertos`}
                    </button>
                  )}

                  {autoResult && (
                    <div className="mt-4 bg-white/3 border border-white/8 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle size={16} className="text-green-400" />
                        <span className="font-sans text-[13px] font-bold text-white">
                          {autoResult.assigned} turno{autoResult.assigned !== 1 ? "s" : ""} asignado{autoResult.assigned !== 1 ? "s" : ""}
                        </span>
                        {autoResult.unassigned > 0 && (
                          <span className="font-sans text-[11px] text-orange-400 ml-2">
                            ({autoResult.unassigned} sin match)
                          </span>
                        )}
                      </div>
                      {autoResult.assignments?.map((a, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                          <div>
                            <p className="font-sans text-[12px] text-white/70 font-semibold">{a.area} — {a.date}</p>
                            <p className="font-sans text-[10px] text-white/40">{a.volunteer_name} ({a.talent_category})</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Send size={10} className="text-green-400" />
                            <span className="font-sans text-[9px] text-green-400">Notificado</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}