import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { CalendarCheck, Shield, QrCode } from "lucide-react";
import QRScanner from "../components/QRScanner";

export default function Asistencia() {
  const { user } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [scanningEvent, setScanningEvent] = useState(null);
  const [asistencia, setAsistencia] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      base44.entities.Evento.list("-date", 20).then(setEventos).catch(() => {});
      base44.entities.Asistencia.filter({ user_email: user.email }, "-date", 50).then(setAsistencia).catch(() => {});
    }
  }, [user]);

  const registrar = async (evento) => {
    if (asistencia.find(a => a.event_name === evento.title)) return;
    setSaving(true);
    const nueva = await base44.entities.Asistencia.create({
      user_name: user.full_name,
      user_email: user.email,
      event_name: evento.title,
      date: new Date().toISOString().split('T')[0],
      status: "presente"
    });
    setAsistencia([nueva, ...asistencia]);
    
    try {
      await base44.auth.updateMe({ points: (user.points || 0) + 20 });
    } catch(e) {}
    
    setSaving(false);
  };

  const handleScan = async (email) => {
    const currentEvent = scanningEvent;
    setScanningEvent(null);
    
    if (!email || !email.includes('@')) {
      alert('Código QR inválido.');
      return;
    }
    
    try {
      const users = await base44.entities.User.filter({ email });
      if (users.length > 0) {
         const scannedUser = users[0];
         await base44.entities.Asistencia.create({
           user_name: scannedUser.full_name,
           user_email: scannedUser.email,
           event_name: currentEvent.title,
           date: new Date().toISOString().split('T')[0],
           status: "presente"
         });
         alert(`✅ Asistencia registrada exitosamente para ${scannedUser.full_name}`);
      } else {
        alert('Usuario no encontrado en la base de datos.');
      }
    } catch (e) {
      console.error(e);
      alert('Error al registrar asistencia. Verifica que tienes permisos de administrador.');
    }
  };

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <Shield size={56} className="text-ndfm-gold/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Registro de Asistencia</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Debes iniciar sesión para registrar tu asistencia a eventos y servicios.</p>
            <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold">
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
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
          <BackButton />
        </div>
        <MobileHeader title="Asistencia" />
        <EditableHeader 
          pageId="asistencia"
          icon={CalendarCheck}
          defaultTag="CONTROL DE ASISTENCIA"
          defaultTitle="Registro de Asistencia"
          defaultSubtitle="Marca tu asistencia para ganar puntos de fe y mantenerte conectado."
          defaultImage="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1600&q=80"
        />
      </div>

      <div className="py-12 px-6 max-w-[800px] mx-auto min-h-[500px]">
        
        <div className="space-y-6">
          {scanningEvent && <QRScanner onScan={handleScan} onClose={() => setScanningEvent(null)} />}
          <h2 className="font-serif font-bold text-white text-[20px]">Próximos y Recientes Eventos</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {eventos.map(e => {
              const asistio = asistencia.find(a => a.event_name === e.title);
              return (
                <div key={e.id} className="bg-ndfm-surface border border-white/10 p-5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-white text-[16px] mb-1">{e.title}</h3>
                    <p className="font-sans text-white/40 text-[12px] mb-4">{e.date} · {e.location || 'NDFM'}</p>
                  </div>
                  {asistio ? (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 font-sans font-bold text-[12px] px-4 py-2 rounded-xl text-center flex items-center justify-center gap-2">
                      <CalendarCheck size={14} /> Asistencia Registrada
                    </div>
                  ) : (
                    <button onClick={() => registrar(e)} disabled={saving} className="bg-ndfm-gold/10 hover:bg-ndfm-gold text-ndfm-gold hover:text-ndfm-dark border border-ndfm-gold/30 font-sans font-bold text-[12px] px-4 py-2 rounded-xl text-center transition-all disabled:opacity-50">
                      Registrar Asistencia
                    </button>
                  )}
                  {user.role === 'admin' && (
                    <button onClick={() => setScanningEvent(e)} className="mt-2 flex justify-center items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-sans font-bold text-[12px] px-4 py-2 rounded-xl text-center transition-all">
                      <QrCode size={14} /> Escanear QR (Admin)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}