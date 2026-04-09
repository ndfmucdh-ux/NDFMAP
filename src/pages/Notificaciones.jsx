import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Bell, CheckCircle2, Plus, Send, X, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";

export default function Notificaciones() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [notificaciones, setNotificaciones] = useState([]);
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", message: "", type: "sistema" });
  const [sending, setSending] = useState(false);

  const loadNotificaciones = () => {
    if (user) {
      base44.entities.Notificacion.list("-date", 50).then(res => {
        setNotificaciones(res.filter(n => !n.user_email || n.user_email === user.email));
      }).catch(() => {});
    }
  };

  useEffect(() => {
    loadNotificaciones();
  }, [user]);

  const markAsRead = async (id) => {
    await base44.entities.Notificacion.update(id, { read: true });
    setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleSendPush = async () => {
    if (!formData.title || !formData.message) return;
    setSending(true);
    try {
      await base44.entities.Notificacion.create({
        title: formData.title,
        message: formData.message,
        type: formData.type,
        date: new Date().toISOString(),
        read: false,
        user_email: "" // Empty means it goes to everyone
      });
      setShowAdminForm(false);
      setFormData({ title: "", message: "", type: "sistema" });
      loadNotificaciones();
      alert("Alerta enviada correctamente a todos los miembros.");
    } catch (e) {
      alert("Error al enviar la notificación.");
    }
    setSending(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <div className="pt-32 px-6 max-w-[800px] mx-auto min-h-[600px] flex-1 w-full">
        <BackButton />
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between mb-8 border-b border-white/10 pb-6 gap-4">
          <div>
            <h1 className="font-serif font-black text-white text-[32px]">Notificaciones</h1>
            <p className="font-sans text-white/50 text-[14px]">Mantente al día con lo que sucede en la iglesia.</p>
          </div>
          <div className="flex items-center gap-4">
            {isAdmin && (
              <button onClick={() => setShowAdminForm(true)} className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-full font-bold text-[12px] hover:bg-ndfm-gold-light transition-all shadow-gold">
                <Plus size={14} /> Crear Alerta (Push)
              </button>
            )}
            <div className="w-12 h-12 bg-ndfm-surface border border-white/10 rounded-full flex items-center justify-center">
              <Bell size={24} className="text-ndfm-gold" />
            </div>
          </div>
        </div>
        
        <div className="space-y-4 relative">
          {!user && (
            <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
               <p className="text-white/50 mb-6 font-serif text-[18px]">Inicia sesión para ver tus notificaciones</p>
               <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark px-8 py-3.5 rounded-full font-bold text-sm shadow-gold hover:scale-105 transition-transform">Iniciar Sesión Segura</button>
            </div>
          )}
          
          <AnimatePresence>
            {user && notificaciones.map((n, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={n.id} 
                className={`p-6 rounded-2xl border transition-colors relative overflow-hidden group ${n.read ? 'bg-white/5 border-white/10' : 'bg-gradient-to-r from-[rgba(209,171,92,0.1)] to-[rgba(209,171,92,0.02)] border-[rgba(209,171,92,0.4)] shadow-[0_0_20px_rgba(209,171,92,0.1)]'}`}
              >
                {!n.read && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-ndfm-gold" />}
                <div className="flex justify-between items-start mb-2 pl-2">
                  <h3 className={`font-serif font-bold text-[18px] ${n.read ? 'text-white/70' : 'text-ndfm-gold'}`}>{n.title}</h3>
                  {!n.read && (
                    <button onClick={() => markAsRead(n.id)} className="flex items-center gap-1.5 text-ndfm-gold/60 hover:text-ndfm-gold transition-colors font-sans text-[11px] font-bold uppercase tracking-wider bg-ndfm-gold/10 px-3 py-1.5 rounded-full">
                      <CheckCircle2 size={14} /> Marcar Leída
                    </button>
                  )}
                </div>
                <p className="font-serif text-white/70 text-[15px] mb-4 pl-2 leading-relaxed">{n.message}</p>
                <div className="flex justify-between items-center font-sans text-[10px] text-white/40 uppercase tracking-[2px] font-bold pl-2 pt-3 border-t border-white/5">
                  <span className="bg-black/30 px-2 py-1 rounded-md">{n.type}</span>
                  <span>{new Date(n.date).toLocaleDateString()}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {user && notificaciones.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 bg-ndfm-surface border border-white/5 rounded-3xl">
              <div className="w-20 h-20 bg-black/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={32} className="text-white/20" />
              </div>
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">Estás al día</h3>
              <p className="text-white/40 font-serif text-[16px]">No tienes notificaciones pendientes en este momento.</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Admin Panel Modal */}
      <AnimatePresence>
        {showAdminForm && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" 
            onClick={() => setShowAdminForm(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-[0_20px_60px_rgba(0,0,0,0.5)] relative overflow-hidden" 
              onClick={e => e.stopPropagation()}
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-ndfm-gold" />
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="font-serif font-bold text-white text-[24px] leading-tight">Alerta Global</h3>
                  <p className="font-sans text-[12px] text-ndfm-gold tracking-wider uppercase font-bold mt-1">Notificación Push Web</p>
                </div>
                <button onClick={() => setShowAdminForm(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 text-white/60 transition-colors">
                  <X size={20}/>
                </button>
              </div>
              
              <div className="space-y-5">
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex gap-3 mb-2">
                  <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
                  <p className="font-sans text-[12px] text-white/70 leading-relaxed">
                    Esta notificación se enviará instantáneamente a <strong className="text-white">todos los miembros registrados</strong>. Úsala para eventos de última hora, recordatorios importantes o avisos urgentes.
                  </p>
                </div>

                <div>
                  <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">Título de la Alerta</label>
                  <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Ej. ¡Nuevo Devocional Disponible!" className="w-full px-5 py-4 font-serif text-[15px] bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold focus:bg-black/40 text-white transition-all" />
                </div>
                
                <div>
                  <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">Mensaje</label>
                  <textarea value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} placeholder="Escribe el mensaje que recibirán todos..." rows={4} className="w-full px-5 py-4 font-serif text-[15px] bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold focus:bg-black/40 text-white resize-none transition-all" />
                </div>

                <div>
                  <label className="block font-sans text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2 ml-2">Tipo de Notificación</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-5 py-4 font-sans text-[14px] font-bold bg-ndfm-dark border border-white/10 rounded-xl focus:outline-none focus:border-ndfm-gold text-white transition-all appearance-none cursor-pointer">
                    <option value="sistema">General / Sistema</option>
                    <option value="evento">Evento / Reunión</option>
                    <option value="mensaje">Nuevo Mensaje / Devocional</option>
                    <option value="grupo">Grupos Pequeños</option>
                  </select>
                </div>

                <div className="pt-4">
                  <button onClick={handleSendPush} disabled={sending || !formData.title || !formData.message} className="flex items-center justify-center gap-3 w-full py-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-black text-[14px] uppercase tracking-wider shadow-gold hover:bg-ndfm-gold-light hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100">
                    {sending ? "Transmitiendo..." : <><Send size={16} /> Enviar Alerta Push Ahora</>}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}