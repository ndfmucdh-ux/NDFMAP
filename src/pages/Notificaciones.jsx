import { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { Bell, CheckCircle2, Plus, Send, X, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import PushSegmentForm from "../components/notificaciones/PushSegmentForm";
import { useLanguage } from '@/context/LanguageContext';

export default function Notificaciones() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAdmin = isAdminRole(user);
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
    // Replaced by PushSegmentForm component
  };

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <div className="pt-24 lg:pt-32 px-4 lg:px-6 max-w-[800px] mx-auto min-h-[600px] flex-1 w-full pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-16">
        <BackButton />
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between mb-8 border-b border-white/10 pb-6 gap-4">
          <div>
            <h1 className="font-serif font-black text-white text-[32px]">{lang === 'en' ? 'Notifications' : 'Notificaciones'}</h1>
            <p className="font-sans text-white/50 text-[14px]">{lang === 'en' ? 'Stay up to date with what is happening in our church.' : 'Mantente al día con lo que sucede en la iglesia.'}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {isAdmin && (
              <button onClick={() => setShowAdminForm(true)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-calm-line bg-calm-paper px-4 py-2 font-body text-xs font-semibold text-calm-ink hover:bg-calm-sand transition-colors [&>svg]:shrink-0">
                <Plus size={14} /> {lang === 'en' ? 'Create alert' : 'Crear Alerta (Push)'}
              </button>
            )}
            <div className="w-12 h-12 shrink-0 bg-ndfm-surface border border-white/10 rounded-full flex items-center justify-center">
              <Bell size={24} className="text-ndfm-gold" />
            </div>
          </div>
        </div>
        
        <div className="space-y-4 relative">
          {!user && (
            <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
               <p className="text-white/50 mb-6 font-serif text-[18px]">{lang === 'en' ? 'Sign in to view your notifications' : 'Inicia sesión para ver tus notificaciones'}</p>
               <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark px-8 py-3.5 rounded-full font-bold text-sm shadow-gold hover:scale-105 transition-transform">{lang === 'en' ? 'Sign in securely' : 'Iniciar Sesión Segura'}</button>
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
                <div className="flex flex-wrap justify-between items-start gap-3 mb-2 pl-2">
                  <h3 className={`min-w-0 flex-1 basis-48 font-serif font-bold text-[18px] ${n.read ? 'text-white/70' : 'text-ndfm-gold'}`}>{n.title}</h3>
                  {!n.read && (
                    <button onClick={() => markAsRead(n.id)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-calm-line bg-calm-paper px-3 py-2 font-body text-xs font-semibold text-calm-ink hover:bg-calm-sand transition-colors [&>svg]:shrink-0">
                      <CheckCircle2 size={14} /> {lang === 'en' ? 'Mark as read' : 'Marcar Leída'}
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
              <h3 className="font-serif font-bold text-white text-[22px] mb-2">{lang === 'en' ? 'You are all caught up' : 'Estás al día'}</h3>
              <p className="text-white/40 font-serif text-[16px]">{lang === 'en' ? 'You have no pending notifications right now.' : 'No tienes notificaciones pendientes en este momento.'}</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Admin Panel Modal - Segmented Push */}
      {showAdminForm && (
        <PushSegmentForm onClose={() => setShowAdminForm(false)} onSent={loadNotificaciones} user={user} />
      )}

      <Footer />
    </div>
  );
}