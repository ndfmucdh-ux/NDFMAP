import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Calendar, Clock, ShieldAlert, CheckCircle, Plus, Users, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";

const AREAS = ["Ujieres", "Media", "Alabanza", "SuperKids", "Seguridad", "Cafetería"];

export default function PanelVoluntarios() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [turnos, setTurnos] = useState([]);
  const [disponibles, setDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("mis_turnos"); // mis_turnos, disponibles, admin
  
  // Admin form
  const [formAdmin, setFormAdmin] = useState({ area: "Ujieres", date: "", time: "", cantidad: 1 });

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const allTurnos = await base44.entities.TurnoVoluntario.list("-date", 100);
      setTurnos(allTurnos.filter(t => t.voluntario_email === user.email));
      setDisponibles(allTurnos.filter(t => t.status === "disponible" && t.voluntario_email !== user.email));
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);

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
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">EQUIPO NDFM</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Panel de Voluntarios</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Únete a nuevos turnos de servicio y administra tus asignaciones actuales.</p>
          </div>
        </div>
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="flex flex-wrap gap-3 mb-10 border-b border-white/10 pb-4">
          <button onClick={() => setActiveTab("mis_turnos")} className={`px-6 py-2.5 rounded-full font-sans text-[13px] font-bold transition-all ${activeTab === "mis_turnos" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/60 hover:text-white"}`}>
            Mis Turnos
          </button>
          <button onClick={() => setActiveTab("disponibles")} className={`px-6 py-2.5 rounded-full font-sans text-[13px] font-bold transition-all ${activeTab === "disponibles" ? "bg-ndfm-gold text-ndfm-dark" : "bg-white/5 text-white/60 hover:text-white"}`}>
            Turnos Disponibles <span className="ml-2 bg-ndfm-gold-deep/30 px-2 py-0.5 rounded-full">{disponibles.length}</span>
          </button>
          {isAdmin && (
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
            ) : isAdmin ? (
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
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}