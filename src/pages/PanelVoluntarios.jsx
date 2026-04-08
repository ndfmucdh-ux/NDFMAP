import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Calendar, Clock, MapPin, CheckCircle, ShieldAlert } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PanelVoluntarios() {
  const { user } = useAuth();
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      base44.entities.TurnoVoluntario.filter({ voluntario_email: user.email }, "-date", 20)
        .then(data => {
          setTurnos(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const confirmarTurno = async (id) => {
    const updated = await base44.entities.TurnoVoluntario.update(id, { status: "confirmado" });
    setTurnos(prev => prev.map(t => t.id === id ? updated : t));
  };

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
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Administra tus turnos de servicio y mantente conectado con tu equipo.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1000px] mx-auto">
        {!user ? (
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-12 text-center">
            <ShieldAlert size={48} className="text-ndfm-gold mx-auto mb-4" />
            <h2 className="font-serif font-bold text-white text-[22px] mb-3">Inicia Sesión</h2>
            <p className="font-sans text-[14px] text-white/60 mb-6">Debes iniciar sesión para ver tu panel de voluntario.</p>
            <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-8 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
              Iniciar Sesión
            </button>
          </div>
        ) : (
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

            <div className="lg:col-span-2 space-y-6">
              <h2 className="font-serif font-bold text-white text-[22px] mb-4">Mis Próximos Turnos</h2>
              
              {loading ? (
                <div className="animate-pulse space-y-4">
                  {[1,2].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl" />)}
                </div>
              ) : turnos.length === 0 ? (
                <div className="bg-[#1C1916] border border-white/5 rounded-2xl p-10 text-center">
                  <Calendar size={40} className="text-white/20 mx-auto mb-4" />
                  <p className="font-serif text-[16px] text-white/40">No tienes turnos asignados por el momento.</p>
                </div>
              ) : (
                turnos.map(turno => (
                  <div key={turno.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`font-sans text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                          turno.status === 'confirmado' ? 'bg-green-500/10 text-green-400' :
                          turno.status === 'completado' ? 'bg-white/5 text-white/40' :
                          'bg-yellow-500/10 text-yellow-400'
                        }`}>
                          {turno.status}
                        </span>
                        <span className="font-sans font-bold text-ndfm-gold text-[12px]">{turno.area}</span>
                      </div>
                      <div className="space-y-1.5 mt-4">
                        <div className="flex items-center gap-2 font-sans text-[13px] text-white/70">
                          <Calendar size={14} className="text-white/40" /> {turno.date}
                        </div>
                        <div className="flex items-center gap-2 font-sans text-[13px] text-white/70">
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
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}