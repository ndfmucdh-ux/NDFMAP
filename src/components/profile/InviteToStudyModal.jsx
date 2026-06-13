import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { X, Send, Search, BookOpen, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function InviteToStudyModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [type, setType] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!isOpen) { setStep(1); setType(""); setTitle(""); setMessage(""); setSearch(""); setSelected([]); setSent(false); }
  }, [isOpen]);

  useEffect(() => {
    if (step === 2) {
      base44.entities.User.list("-created_date", 100).then(all => {
        setUsers(all.filter(u => u.email !== user?.email));
      }).catch(() => {});
    }
  }, [step]);

  const filteredUsers = users.filter(u =>
    !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const toggleUser = (email) => {
    setSelected(prev => prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]);
  };

  const handleSend = async () => {
    if (!type || selected.length === 0) return;
    setSending(true);
    try {
      await Promise.all(selected.map(email => base44.entities.StudyInvite.create({
        from_email: user.email,
        from_name: user.full_name,
        to_email: email,
        type,
        resource_title: title || undefined,
        message: message || undefined,
        status: "pendiente",
      })));
      setSent(true);
      setTimeout(() => onClose(), 1500);
    } catch (e) {
      console.error(e);
      toast.error("No se pudieron enviar las invitaciones. Intenta de nuevo.");
    }
    setSending(false);
  };

  if (!isOpen) return null;

  const TYPES = [
    { value: "devocional", label: "📖 Devocional", desc: "Estudiar un devocional juntos" },
    { value: "plan_lectura", label: "📚 Plan de Lectura", desc: "Leer la Biblia en equipo" },
    { value: "ruta", label: "🗺️ Ruta de Aprendizaje", desc: "Crecer en una ruta juntos" },
    { value: "clase", label: "🎓 Clase de Discipulado", desc: "Tomar una clase en grupo" },
    { value: "reto", label: "🔥 Reto Espiritual", desc: "Completar un reto juntos" },
    { value: "discusion", label: "💬 Discusión Abierta", desc: "Debatir y compartir ideas" },
  ];

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#1A1714] border border-white/10 rounded-[2rem] w-full max-w-[480px] max-h-[85vh] overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-rose-500/20 flex items-center justify-center">
              <Send size={16} className="text-indigo-400" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-white text-[16px]">Invitar a Estudiar</h3>
              <p className="font-sans text-[10px] text-white/40">Paso {step} de 2</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18} /></button>
        </div>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-10 text-center">
              <div className="text-[48px] mb-3">🎉</div>
              <p className="font-sans font-bold text-white text-[16px]">¡Invitaciones enviadas!</p>
              <p className="font-sans text-[12px] text-white/40 mt-1">{selected.length} persona{selected.length > 1 ? "s" : ""} invitada{selected.length > 1 ? "s" : ""}</p>
            </motion.div>
          ) : step === 1 ? (
            <motion.div key="step1" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
              {TYPES.map(t => (
                <button
                  key={t.value}
                  onClick={() => { setType(t.value); }}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    type === t.value
                      ? "bg-ndfm-gold/15 border-ndfm-gold/30"
                      : "bg-white/[0.03] border-white/[0.06] hover:border-white/15"
                  }`}
                >
                  <p className="font-sans font-bold text-[13px] text-white">{t.label}</p>
                  <p className="font-sans text-[10px] text-white/40 mt-0.5">{t.desc}</p>
                </button>
              ))}
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Título / recurso específico (opcional)" className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
              <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Mensaje personal (opcional)" rows={2} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none resize-none" />
              <button onClick={() => type && setStep(2)} disabled={!type} className="w-full py-3 rounded-xl bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[13px] disabled:opacity-30 shadow-gold active:scale-[0.97] transition-transform">
                Siguiente → Elegir personas
              </button>
            </motion.div>
          ) : (
            <motion.div key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="p-5 space-y-3">
              <div className="relative">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar persona..." className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold outline-none" />
              </div>
              <div className="max-h-[300px] overflow-y-auto space-y-1.5">
                {filteredUsers.map(u => {
                  const sel = selected.includes(u.email);
                  return (
                    <button key={u.email} onClick={() => toggleUser(u.email)} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${sel ? "bg-ndfm-gold/10 border-ndfm-gold/30" : "bg-white/[0.02] border-white/[0.05] hover:border-white/15"}`}>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500/30 to-ndfm-gold/20 flex items-center justify-center text-[12px] font-bold text-white shrink-0 overflow-hidden">
                        {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover rounded-full" /> : u.full_name?.[0] || "?"}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className="font-sans font-bold text-[12px] text-white truncate">{u.full_name}</p>
                        <p className="font-sans text-[9px] text-white/30 truncate">{u.email}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${sel ? "border-ndfm-gold bg-ndfm-gold" : "border-white/20"}`}>
                        {sel && <div className="w-2 h-2 rounded-full bg-ndfm-dark" />}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl bg-white/[0.06] font-sans font-bold text-[12px] text-white/60">← Atrás</button>
                <button onClick={handleSend} disabled={sending || selected.length === 0} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-ndfm-gold to-amber-500 text-ndfm-dark font-sans font-bold text-[13px] disabled:opacity-30 active:scale-[0.97] transition-transform flex items-center justify-center gap-2">
                  {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <><Send size={14} /> Enviar ({selected.length})</>}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}