import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Bell, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";

export default function Notificaciones() {
  const { user } = useAuth();
  const [notificaciones, setNotificaciones] = useState([]);

  useEffect(() => {
    if (user) {
      base44.entities.Notificacion.list("-date", 50).then(res => {
        setNotificaciones(res.filter(n => !n.user_email || n.user_email === user.email));
      }).catch(() => {});
    }
  }, [user]);

  const markAsRead = async (id) => {
    await base44.entities.Notificacion.update(id, { read: true });
    setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="pt-32 px-6 max-w-[800px] mx-auto min-h-[600px]">
        <BackButton />
        <div className="mt-8 flex items-center justify-between mb-8 border-b border-white/10 pb-6">
          <div>
            <h1 className="font-serif font-black text-white text-[32px]">Notificaciones</h1>
            <p className="font-sans text-white/50 text-[14px]">Mantente al día con lo que sucede en la iglesia.</p>
          </div>
          <Bell size={32} className="text-ndfm-gold opacity-50" />
        </div>
        
        <div className="space-y-4">
          {!user && (
            <div className="text-center py-10">
               <p className="text-white/50 mb-4">Inicia sesión para ver tus notificaciones</p>
               <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark px-6 py-2 rounded-full font-bold text-sm">Iniciar Sesión</button>
            </div>
          )}
          {user && notificaciones.map(n => (
            <div key={n.id} className={`p-6 rounded-2xl border transition-colors ${n.read ? 'bg-white/5 border-white/10' : 'bg-[rgba(209,171,92,0.05)] border-[rgba(209,171,92,0.3)]'}`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className={`font-serif font-bold text-[18px] ${n.read ? 'text-white/70' : 'text-ndfm-gold'}`}>{n.title}</h3>
                {!n.read && (
                  <button onClick={() => markAsRead(n.id)} className="text-ndfm-gold/50 hover:text-ndfm-gold transition-colors">
                    <CheckCircle2 size={20} />
                  </button>
                )}
              </div>
              <p className="font-serif text-white/60 text-[15px] mb-3">{n.message}</p>
              <div className="flex justify-between items-center font-sans text-[11px] text-white/40 uppercase tracking-wider font-bold">
                <span>{n.type}</span>
                <span>{new Date(n.date).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {user && notificaciones.length === 0 && (
            <div className="text-center py-20">
              <Bell size={48} className="text-white/20 mx-auto mb-4" />
              <p className="text-white/40 font-serif">No tienes notificaciones en este momento.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}