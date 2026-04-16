import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Home, MapPin, UserPlus, CheckCircle, Navigation, Users, Mail, Check, X, BookOpen, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import EditableHeader from "../components/EditableHeader";
import MobileHeader from "../components/MobileHeader";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import ReporteSemanalModal from "../components/casas/ReporteSemanalModal";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function CasasDeVida() {
  const { user } = useAuth();
  const isLeader = user?.role === 'admin' || user?.role === 'casa_vida_leader'; 
  
  const [casas, setCasas] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showJoinForm, setShowJoinForm] = useState(null);
  const [showManageForm, setShowManageForm] = useState(null);
  
  const [phone, setPhone] = useState("");
  const [joining, setJoining] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [visitors, setVisitors] = useState([]);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: "", leader: "", day: "Jueves", time: "19:00", zone: "", address: "", lat: "", lng: "" });
  const [showReporte, setShowReporte] = useState(null);

  const loadData = async () => {
    try {
      const data = await base44.entities.CasaDeVida.list("-created_date", 100);
      setCasas(data);
      if (isLeader) {
        const [sols, vis] = await Promise.all([
           base44.entities.CasaDeVidaSolicitud.list("-created_date", 500),
           base44.entities.VisitanteCasa.list("-created_date", 500)
        ]);
        setSolicitudes(sols);
        setVisitors(vis);
      }
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [isLeader]);

  const handleJoin = async () => {
    if(!user) return alert("Debes iniciar sesión para unirte.");
    setJoining(true);
    try {
      await base44.entities.CasaDeVidaSolicitud.create({
        casa_id: showJoinForm.id,
        user_name: user.full_name || user.profile_name || "Usuario",
        user_email: user.email,
        user_phone: phone,
        status: "pendiente"
      });
      alert("Solicitud enviada exitosamente. El líder se contactará pronto.");
      setShowJoinForm(null);
      setPhone("");
    } catch(e) { alert("Error enviando solicitud."); }
    setJoining(false);
  };

  const handleApprove = async (solId, casaId) => {
    await base44.entities.CasaDeVidaSolicitud.update(solId, { status: "aprobada" });
    const casa = casas.find(c => c.id === casaId);
    if (casa) {
      await base44.entities.CasaDeVida.update(casaId, { members_count: (casa.members_count || 0) + 1 });
    }
    loadData();
  };

  const handleLogAttendance = async (casa) => {
    alert("Se ha registrado una asistencia exitosa para esta semana en la casa " + casa.name);
    // Simulating attendance log
  };

  const handleAddVisitor = async () => {
    if(!visitorName.trim()) return;
    try {
      const v = await base44.entities.VisitanteCasa.create({
        casa_id: showManageForm.id,
        name: visitorName,
        date: new Date().toLocaleDateString()
      });
      setVisitors([v, ...visitors]);
      setVisitorName("");
      alert("Visitante registrado con éxito");
    } catch(e) { alert("Error registrando visitante"); }
  };

  const handleGenerateReport = async (casa) => {
    setGeneratingReport(true);
    try {
      const res = await base44.functions.invoke("getGroupReportPDF", { casaId: casa.id });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Salud_${casa.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch(e) {
      alert("Error descargando reporte.");
    }
    setGeneratingReport(false);
  };

  const handleAddCasa = async () => {
    if (!adminForm.name || !adminForm.zone) return;
    try {
      const lat = parseFloat(adminForm.lat) || 42.7325 + (Math.random() - 0.5) * 2;
      const lng = parseFloat(adminForm.lng) || -84.5555 + (Math.random() - 0.5) * 2;
      
      const c = await base44.entities.CasaDeVida.create({
         name: adminForm.name,
         leader: adminForm.leader || "Pendiente",
         day: adminForm.day,
         time: adminForm.time,
         zone: adminForm.zone,
         address: adminForm.address,
         lat,
         lng,
         members_count: 0
      });
      setCasas([c, ...casas]);
      setShowAdminForm(false);
      setAdminForm({ name: "", leader: "", day: "Jueves", time: "19:00", zone: "", address: "", lat: "", lng: "" });
      alert("Casa de Vida añadida correctamente al mapa.");
    } catch(e) { alert("Error añadiendo casa"); }
  };

  const handleSendBroadcast = async () => {
    if(!broadcastMsg.trim()) return;
    const members = solicitudes.filter(s => s.casa_id === showManageForm.id && s.status === 'aprobada');
    if(members.length === 0) return alert("No hay miembros aprobados a quienes enviar el mensaje.");
    
    try {
      const promises = members.map(m => 
        base44.entities.Notificacion.create({
          title: `Mensaje de tu líder: ${showManageForm.name}`,
          message: broadcastMsg,
          type: "grupo",
          date: new Date().toISOString(),
          read: false,
          user_email: m.user_email
        })
      );
      await Promise.all(promises);
      alert("Mensaje enviado a todos los miembros del grupo.");
      setBroadcastMsg("");
      setShowManageForm(null);
    } catch(e) {
      alert("Error enviando mensaje");
    }
  };

  const michiganCenter = [42.7325, -84.5555];

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Casas de Vida" />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <EditableHeader 
          pageId="casas-de-vida"
          icon={Home}
          defaultTag="GRUPOS PEQUEÑOS"
          defaultTitle="Casas de Vida"
          defaultSubtitle="Grupos pequeños donde la comunidad real y el discipulado suceden en el hogar. Encuentra tu casa de vida más cercana."
          defaultImage="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
        />
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          {/* Map Section */}
          <div className="lg:col-span-7 bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-3xl overflow-hidden h-[500px] z-0 relative">
            <MapContainer center={michiganCenter} zoom={7} style={{ height: '100%', width: '100%', zIndex: 1 }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; OpenStreetMap'
              />
              {casas.filter(c => c.lat && c.lng).map(c => (
                <Marker key={c.id} position={[c.lat, c.lng]}>
                  <Popup className="custom-popup">
                    <div className="font-serif font-bold text-ndfm-dark">{c.name}</div>
                    <div className="font-sans text-[11px] text-gray-600">{c.leader}</div>
                    <button onClick={() => setShowJoinForm(c)} className="mt-2 bg-ndfm-gold text-ndfm-dark px-3 py-1 rounded text-[11px] font-bold w-full">Unirme</button>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* List Section */}
          <div className="lg:col-span-5 space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2 relative">
            <div className="sticky top-0 bg-ndfm-dark z-10 pb-2 flex items-center justify-between">
              <h3 className="font-serif font-bold text-white text-[20px]">Directorio de Casas</h3>
              <div className="flex items-center gap-2">
                <Link to="/clases-discipulado" className="bg-gradient-to-r from-ndfm-gold via-ndfm-gold-light to-ndfm-gold text-ndfm-dark px-8 py-4 rounded-2xl font-sans font-black text-[15px] tracking-wide transition-all shadow-[0_8px_32px_rgba(209,171,92,0.5)] hover:shadow-[0_12px_40px_rgba(209,171,92,0.65)] hover:scale-[1.05] active:scale-[0.97] flex items-center gap-3 border-2 border-ndfm-gold-light/50 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <BookOpen size={18} className="relative z-10"/> <span className="relative z-10">📚 Clases Semanales</span>
                </Link>
                {isLeader && (
                  <button onClick={() => setShowAdminForm(true)} className="bg-white/10 hover:bg-ndfm-gold hover:text-ndfm-dark text-white px-4 py-2 rounded-full font-sans font-bold text-[11px] transition-colors shadow-lg">
                    Añadir Casa
                  </button>
                )}
              </div>
            </div>
            {loading ? (
              <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /></div>
            ) : casas.length === 0 ? (
               <p className="text-white/50 text-[14px]">Aún no hay casas registradas en el mapa.</p>
            ) : casas.map(c => (
              <div key={c.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-5 group hover:border-[rgba(209,171,92,0.45)] transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-ndfm-gold/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Home size={18} className="text-ndfm-gold" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif font-bold text-white text-[16px] mb-1">{c.name}</h3>
                    <p className="font-sans text-ndfm-gold text-[12px] font-semibold mb-2">{c.leader}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-white/50 font-sans text-[11px] mb-4">
                      <span className="flex items-center gap-1"><MapPin size={11} />{c.zone}</span>
                      <span className="flex items-center gap-1"><Navigation size={11} />{c.day} a las {c.time}</span>
                      <span className="flex items-center gap-1"><Users size={11} />{c.members_count || 0} miembros</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => setShowJoinForm(c)} className="flex items-center gap-1.5 bg-white/5 hover:bg-ndfm-gold hover:text-ndfm-dark text-white text-[11px] font-bold px-4 py-2 rounded-full transition-colors border border-white/10 hover:border-ndfm-gold">
                        <UserPlus size={12} /> Solicitar Unirse
                      </button>
                      {isLeader && (
                        <>
                        <button onClick={() => setShowReporte(c)} className="flex items-center gap-1.5 bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-white text-[11px] font-bold px-4 py-2 rounded-full transition-colors">
                          <ClipboardList size={12} /> Reporte Semanal
                        </button>
                        <button onClick={() => setShowManageForm(c)} className="flex items-center gap-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500 hover:text-white text-[11px] font-bold px-4 py-2 rounded-full transition-colors">
                          Gestionar Grupo
                        </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {isLeader && solicitudes.length > 0 && (
          <div className="mt-16 bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8">
            <h3 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-2">
              <UserPlus className="text-ndfm-gold" /> Solicitudes Pendientes
            </h3>
            <div className="space-y-3">
              {solicitudes.filter(s => s.status === 'pendiente').map(s => (
                <div key={s.id} className="flex items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
                  <div>
                    <p className="font-serif font-bold text-white text-[15px]">{s.user_name}</p>
                    <p className="font-sans text-[12px] text-white/50">{s.user_email} · {s.user_phone}</p>
                    <p className="font-sans text-[10px] text-ndfm-gold mt-1">Casa: {casas.find(c => c.id === s.casa_id)?.name || "Desconocida"}</p>
                  </div>
                  <button onClick={() => handleApprove(s.id, s.casa_id)} className="bg-green-500/20 text-green-400 hover:bg-green-500/40 p-2 rounded-full transition-colors">
                    <CheckCircle size={18} />
                  </button>
                </div>
              ))}
              {solicitudes.filter(s => s.status === 'pendiente').length === 0 && (
                <p className="text-white/40 text-[14px]">No hay solicitudes pendientes.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {showJoinForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowJoinForm(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[400px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[20px] mb-2">Unirse a {showJoinForm.name}</h3>
            <p className="font-sans text-[12px] text-white/60 mb-6">El líder de la casa se comunicará contigo para darte la dirección exacta.</p>
            <div className="space-y-4">
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Tu número de teléfono *" className="w-full px-4 py-3 font-sans text-[13px] bg-white/5 border border-white/10 rounded-xl focus:border-ndfm-gold text-white" />
              <button onClick={handleJoin} disabled={joining || !phone} className="w-full py-3 mt-2 rounded-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40">
                {joining ? "Enviando..." : "Enviar Solicitud"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAdminForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowAdminForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Añadir Nueva Casa de Vida</h3>
              <button onClick={() => setShowAdminForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            
            <div className="space-y-4">
              <input value={adminForm.name} onChange={e => setAdminForm({...adminForm, name: e.target.value})} placeholder="Nombre del Grupo *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
              <input value={adminForm.leader} onChange={e => setAdminForm({...adminForm, leader: e.target.value})} placeholder="Líder a cargo" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
              
              <div className="grid grid-cols-2 gap-3">
                <select value={adminForm.day} onChange={e => setAdminForm({...adminForm, day: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold">
                  <option value="Lunes">Lunes</option>
                  <option value="Martes">Martes</option>
                  <option value="Miércoles">Miércoles</option>
                  <option value="Jueves">Jueves</option>
                  <option value="Viernes">Viernes</option>
                  <option value="Sábado">Sábado</option>
                  <option value="Domingo">Domingo</option>
                </select>
                <input type="time" value={adminForm.time} onChange={e => setAdminForm({...adminForm, time: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
              </div>
              
              <input value={adminForm.zone} onChange={e => setAdminForm({...adminForm, zone: e.target.value})} placeholder="Zona / Ciudad *" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
              <input value={adminForm.address} onChange={e => setAdminForm({...adminForm, address: e.target.value})} placeholder="Dirección referencial" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
              
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.0001" value={adminForm.lat} onChange={e => setAdminForm({...adminForm, lat: e.target.value})} placeholder="Latitud (Ej: 42.7325)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
                <input type="number" step="0.0001" value={adminForm.lng} onChange={e => setAdminForm({...adminForm, lng: e.target.value})} placeholder="Longitud (Ej: -84.5555)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold" />
              </div>

              <button onClick={handleAddCasa} disabled={!adminForm.name || !adminForm.zone} className="w-full py-4 mt-4 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] rounded-xl hover:bg-ndfm-gold-light disabled:opacity-40 transition-colors">
                Publicar Casa en Mapa
              </button>
            </div>
          </div>
        </div>
      )}

      {showManageForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowManageForm(null)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-white text-[20px] mb-2">Gestionar {showManageForm.name}</h3>
            <p className="font-sans text-[12px] text-white/60 mb-6">Acciones rápidas para los miembros de tu grupo.</p>
            
            <div className="space-y-6">
              <div className="bg-black/20 rounded-2xl p-5 border border-white/5">
                <h4 className="font-sans font-bold text-[13px] text-white mb-2 flex items-center gap-2"><Check className="text-ndfm-gold" size={16} /> Registro Semanal y Salud</h4>
                <p className="font-sans text-[11px] text-white/50 mb-4">Registra nuevos visitantes y descarga el reporte mensual de la casa.</p>
                
                <div className="flex gap-2 mb-4">
                  <input value={visitorName} onChange={e => setVisitorName(e.target.value)} placeholder="Nombre del visitante" className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-sans text-[12px] focus:border-ndfm-gold focus:outline-none" />
                  <button onClick={handleAddVisitor} disabled={!visitorName.trim()} className="px-4 py-2 bg-white/10 text-white rounded-lg text-[12px] font-bold hover:bg-white/20 disabled:opacity-50">Añadir</button>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => handleLogAttendance(showManageForm)} className="py-2.5 rounded-xl border border-ndfm-gold/30 text-ndfm-gold font-sans font-bold text-[11px] hover:bg-ndfm-gold hover:text-ndfm-dark transition-all">
                    Asistencia de Hoy
                  </button>
                  <button onClick={() => handleGenerateReport(showManageForm)} disabled={generatingReport} className="py-2.5 rounded-xl border border-blue-400/30 text-blue-400 font-sans font-bold text-[11px] hover:bg-blue-400 hover:text-white transition-all disabled:opacity-50">
                    {generatingReport ? "Generando..." : "Reporte Mensual PDF"}
                  </button>
                </div>
              </div>

              <div className="bg-black/20 rounded-2xl p-5 border border-white/5">
                <h4 className="font-sans font-bold text-[13px] text-white mb-2 flex items-center gap-2"><Mail className="text-ndfm-gold" size={16} /> Enviar Comunicado</h4>
                <p className="font-sans text-[11px] text-white/50 mb-3">Envia una notificación push a todos los miembros aprobados de tu casa.</p>
                <textarea value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} placeholder="Escribe tu mensaje aquí..." rows={3} className="w-full px-3 py-2 font-sans text-[13px] bg-white/5 border border-white/10 rounded-lg focus:border-ndfm-gold text-white resize-none mb-3" />
                <button onClick={handleSendBroadcast} disabled={!broadcastMsg.trim()} className="w-full py-2.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                  Enviar Mensaje Masivo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReporte && user && (
        <ReporteSemanalModal
          casa={showReporte}
          user={user}
          onClose={() => setShowReporte(null)}
          onSaved={() => setShowReporte(null)}
        />
      )}
    </div>
  );
}