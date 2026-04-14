import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Search, Users, Mail, Phone, Clock, Filter, Send, X, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MINISTERIOS = ["Todos", "Música", "Fotografía", "Cocina", "Liderazgo", "Enseñanza", "Tecnología", "Sonido", "Intercesión", "Niños", "Jóvenes", "Logística"];

export default function DirectorioTalentos() {
  const { user } = useAuth();
  const [talentos, setTalentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [contactModal, setContactModal] = useState(null);
  const [contactMsg, setContactMsg] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    base44.entities.TalentoUsuario.list("-created_date", 200)
      .then(setTalentos)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = talentos.filter(t => {
    const q = search.toLowerCase();
    const searchMatch = !search || (t.user_name || "").toLowerCase().includes(q) || (t.talents || []).some(s => s.toLowerCase().includes(q));
    const filterMatch = filtro === "Todos" || (t.talents || []).some(s => s.toLowerCase().includes(filtro.toLowerCase()));
    return searchMatch && filterMatch;
  });

  const handleContact = async () => {
    if (!contactMsg.trim() || !contactModal) return;
    setSending(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: contactModal.user_email,
        subject: `Solicitud de Equipo — ${user?.full_name || "Un miembro"} quiere conectar contigo`,
        body: `Hola ${contactModal.user_name},\n\n${user?.full_name || "Un miembro de NDFM"} te ha enviado un mensaje:\n\n"${contactMsg}"\n\nResponde a: ${user?.email || "N/A"}\n\n— Nación de Fe Michigan`
      });
      alert("¡Mensaje enviado exitosamente!");
      setContactModal(null);
      setContactMsg("");
    } catch {
      alert("Error al enviar. Intenta de nuevo.");
    }
    setSending(false);
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <MobileHeader title="Directorio de Talentos" />

      <div className="relative bg-ndfm-deeper py-20 pt-28 lg:py-28 lg:pt-36 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4"><BackButton /></div>
        <EditableHeader
          pageId="directorio-talentos"
          icon={Zap}
          defaultTag="SERVICIO Y COMUNIDAD"
          defaultTitle="Directorio de Talentos"
          defaultSubtitle="Descubre los dones de nuestra comunidad y únete a un equipo de servicio."
          defaultImage="https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1600&q=80"
        />
      </div>

      <div className="py-8 lg:py-14 px-4 lg:px-20 max-w-[1100px] mx-auto pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-16">
        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre o talento..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-11 pr-4 py-3 font-sans text-[13px] text-white focus:outline-none focus:border-ndfm-gold" />
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {MINISTERIOS.slice(0, 8).map(m => (
              <button key={m} onClick={() => setFiltro(m)}
                className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold border transition-all ${filtro === m ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'bg-white/5 text-white/60 border-white/10 hover:border-ndfm-gold/50'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Users size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">No se encontraron voluntarios con ese talento.</p>
            <p className="font-sans text-[13px] text-white/30 mt-2">¿Quieres registrarte? Ve a tu <a href="/perfil" className="text-ndfm-gold underline">perfil</a> y comparte tus talentos.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="bg-ndfm-surface border border-white/8 rounded-2xl p-5 hover:border-ndfm-gold/30 transition-all group">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-ndfm-gold/15 border border-ndfm-gold/30 flex items-center justify-center text-ndfm-gold font-serif font-black text-[18px] shrink-0">
                    {(t.user_name || "?")[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif font-bold text-white text-[16px] truncate">{t.user_name}</h3>
                    {t.availability && (
                      <span className="inline-flex items-center gap-1 font-sans text-[10px] text-white/50 mt-1">
                        <Clock size={10} /> {t.availability}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(t.talents || []).map(talent => (
                    <span key={talent} className="bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans text-[10px] font-bold px-2.5 py-1 rounded-full">
                      {talent}
                    </span>
                  ))}
                </div>
                {user && (
                  <button onClick={() => setContactModal(t)}
                    className="w-full flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white/70 font-sans text-[12px] font-bold py-2.5 rounded-xl hover:bg-ndfm-gold/10 hover:border-ndfm-gold/30 hover:text-ndfm-gold transition-all">
                    <Mail size={13} /> Contactar
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {contactModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setContactModal(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 max-w-[440px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-serif font-bold text-white text-[18px]">Contactar a {contactModal.user_name}</h3>
                <button onClick={() => setContactModal(null)} className="text-white/40 hover:text-white p-1"><X size={18} /></button>
              </div>
              <p className="font-sans text-[12px] text-white/50 mb-4">
                Envía un mensaje para solicitar unirte a un equipo de servicio o conectar por un talento específico.
              </p>
              <textarea value={contactMsg} onChange={e => setContactMsg(e.target.value)} rows={4} placeholder="Ej: Hola, me gustaría unirme al equipo de música..."
                className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none resize-none mb-4" />
              <button onClick={handleContact} disabled={sending || !contactMsg.trim()}
                className="w-full py-3.5 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
                {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={15} /> Enviar Solicitud</>}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}