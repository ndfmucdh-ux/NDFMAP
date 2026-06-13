import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Shield, Users, Plus, X, Send, ChevronRight, Trophy, MessageSquare, UserPlus, Flame } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const CATEGORY_CONFIG = {
  oracion: { emoji: "🙏", label: "Oración", color: "from-rose-500/20 to-pink-500/10" },
  estudio: { emoji: "📖", label: "Estudio", color: "from-sky-500/20 to-blue-500/10" },
  ministerio: { emoji: "⚔️", label: "Ministerio", color: "from-amber-500/20 to-orange-500/10" },
  discipulado: { emoji: "🌱", label: "Discipulado", color: "from-emerald-500/20 to-teal-500/10" },
  jovenes: { emoji: "🔥", label: "Jóvenes", color: "from-purple-500/20 to-indigo-500/10" },
  mujeres: { emoji: "👑", label: "Mujeres", color: "from-pink-500/20 to-rose-500/10" },
  hombres: { emoji: "🛡️", label: "Hombres", color: "from-blue-500/20 to-slate-500/10" },
  matrimonios: { emoji: "💍", label: "Matrimonios", color: "from-ndfm-gold/20 to-amber-500/10" },
};

export default function IntercessorSquads() {
  const { user } = useAuth();
  const [squads, setSquads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSquad, setActiveSquad] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "oracion" });

  useEffect(() => {
    base44.entities.IntercessorSquad.list("-created_date", 50).then(s => {
      setSquads(s);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const mySquads = squads.filter(s => s.members?.includes(user?.email) || s.leader_email === user?.email);
  const availableSquads = squads.filter(s => !s.members?.includes(user?.email) && s.leader_email !== user?.email);

  const handleJoin = async (squad) => {
    try {
      const newMembers = [...(squad.members || []), user.email];
      const updated = await base44.entities.IntercessorSquad.update(squad.id, { members: newMembers });
      setSquads(prev => prev.map(s => s.id === squad.id ? updated : s));
    } catch (e) {
      console.error(e);
      toast.error("No se pudo unir al grupo. Intenta de nuevo.");
    }
  };

  const handleLeave = async (squad) => {
    try {
      const newMembers = (squad.members || []).filter(m => m !== user.email);
      const updated = await base44.entities.IntercessorSquad.update(squad.id, { members: newMembers });
      setSquads(prev => prev.map(s => s.id === squad.id ? updated : s));
      if (activeSquad?.id === squad.id) setActiveSquad(null);
    } catch (e) {
      console.error(e);
      toast.error("No se pudo salir del grupo.");
    }
  };

  const handleCreate = async () => {
    if (!form.name) return;
    try {
      const newSquad = await base44.entities.IntercessorSquad.create({
        ...form,
        leader_email: user.email,
        leader_name: user.full_name,
        members: [user.email],
      });
      setSquads(prev => [newSquad, ...prev]);
      setShowCreate(false);
      setForm({ name: "", description: "", category: "oracion" });
    } catch (e) {
      console.error(e);
      toast.error("No se pudo crear el grupo. Intenta de nuevo.");
    }
  };

  const openChat = async (squad) => {
    setActiveSquad(squad);
    try {
      const msgs = await base44.entities.SquadMessage.filter({ squad_id: squad.id }, "-created_date", 50);
      setMessages(msgs.reverse());
    } catch (e) {
      console.error(e);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!msgText.trim() || !activeSquad) return;
    const draft = msgText;
    setMsgText("");
    try {
      const msg = await base44.entities.SquadMessage.create({
        squad_id: activeSquad.id,
        user_email: user.email,
        user_name: user.profile_name || user.full_name,
        text: draft,
      });
      setMessages(prev => [...prev, msg]);
    } catch (e) {
      console.error(e);
      setMsgText(draft); // restore draft
      toast.error("No se pudo enviar el mensaje.");
    }
  };

  const memberCount = (s) => (s.members?.length || 0) + (s.leader_email && !s.members?.includes(s.leader_email) ? 1 : 0);

  if (loading) return null;

  return (
    <div className="bg-gradient-to-br from-[#1A1520] via-[#1A1714] to-[#171411] border border-rose-500/15 rounded-[2rem] overflow-hidden shadow-[0_0_30px_rgba(244,63,94,0.08)]">
      <div className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/30 to-indigo-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(244,63,94,0.2)]">
            <Shield size={18} className="text-rose-400" />
          </div>
          <div>
            <h3 className="font-sans font-black text-white text-[15px]">Grupos de Intercesión</h3>
            <p className="font-sans text-[9px] text-white/30">{mySquads.length} grupos · Progreso colectivo</p>
          </div>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-1 bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold font-sans text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-ndfm-gold/25 transition-all">
          <Plus size={12} /> Crear
        </button>
      </div>

      <div className="px-5 pb-5 space-y-4">
        {/* My Squads */}
        {mySquads.length > 0 && (
          <div>
            <p className="font-sans text-[9px] text-ndfm-gold/70 font-bold uppercase tracking-widest mb-2">Mis Grupos</p>
            <div className="space-y-2">
              {mySquads.map(s => {
                const cat = CATEGORY_CONFIG[s.category] || CATEGORY_CONFIG.oracion;
                return (
                  <motion.div key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`bg-gradient-to-r ${cat.color} border border-white/[0.08] rounded-xl p-3.5`}>
                    <div className="flex items-center gap-3">
                      <span className="text-[20px]">{cat.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-sans font-bold text-[13px] text-white truncate">{s.name}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="font-sans text-[9px] text-white/40"><Users size={9} className="inline mr-1" />{memberCount(s)}/{s.max_members || 12}</span>
                          <span className="font-sans text-[9px] text-white/40"><Trophy size={9} className="inline mr-1" />{s.missions_completed || 0} misiones</span>
                          <span className="font-sans text-[9px] text-white/40"><Flame size={9} className="inline mr-1" />{s.total_xp || 0} XP</span>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button onClick={() => openChat(s)} className="w-8 h-8 rounded-lg bg-white/[0.08] flex items-center justify-center text-white/50 hover:text-ndfm-gold transition-colors">
                          <MessageSquare size={14} />
                        </button>
                        {s.leader_email !== user?.email && (
                          <button onClick={() => handleLeave(s)} className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400/50 hover:text-red-400 transition-colors">
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-2 h-1.5 bg-black/20 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-ndfm-gold to-amber-500 rounded-full" style={{ width: `${Math.min(100, (s.total_xp || 0) / 10)}%` }} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Available Squads */}
        {availableSquads.length > 0 && (
          <div>
            <p className="font-sans text-[9px] text-white/35 font-bold uppercase tracking-widest mb-2">Grupos Disponibles</p>
            <div className="space-y-2">
              {availableSquads.slice(0, 4).map(s => {
                const cat = CATEGORY_CONFIG[s.category] || CATEGORY_CONFIG.oracion;
                const full = memberCount(s) >= (s.max_members || 12);
                return (
                  <div key={s.id} className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
                    <span className="text-[18px]">{cat.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans font-bold text-[12px] text-white truncate">{s.name}</p>
                      <p className="font-sans text-[9px] text-white/30">{memberCount(s)}/{s.max_members || 12} miembros · {cat.label}</p>
                    </div>
                    <button
                      onClick={() => !full && handleJoin(s)}
                      disabled={full}
                      className={`flex items-center gap-1 font-sans text-[10px] font-bold px-3 py-1.5 rounded-full transition-all ${full ? "bg-white/5 text-white/20" : "bg-ndfm-gold/15 border border-ndfm-gold/25 text-ndfm-gold hover:bg-ndfm-gold/25"}`}
                    >
                      {full ? "Lleno" : <><UserPlus size={11} /> Unirme</>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {squads.length === 0 && (
          <div className="text-center py-6">
            <Shield size={32} className="text-white/10 mx-auto mb-2" />
            <p className="font-sans text-[12px] text-white/30">No hay grupos aún. ¡Crea el primero!</p>
          </div>
        )}
      </div>

      {/* Create Squad Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-[#1E1B17] border border-ndfm-gold/30 rounded-2xl p-6 w-full max-w-[400px]">
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-serif font-bold text-white text-[18px]">Crear Grupo</h3>
                <button onClick={() => setShowCreate(false)} className="text-white/40"><X size={18} /></button>
              </div>
              <div className="space-y-3">
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre del grupo" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descripción (opcional)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(CATEGORY_CONFIG).map(([key, cat]) => (
                    <button key={key} onClick={() => setForm({ ...form, category: key })} className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${form.category === key ? "bg-ndfm-gold/15 border-ndfm-gold/30" : "bg-white/[0.03] border-white/[0.06]"}`}>
                      <span className="text-[16px]">{cat.emoji}</span>
                      <span className="font-sans text-[8px] text-white/50">{cat.label}</span>
                    </button>
                  ))}
                </div>
                <button onClick={handleCreate} disabled={!form.name} className="w-full py-3 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl hover:bg-ndfm-gold-light transition-colors mt-2">Crear Grupo</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Squad Chat Modal */}
      <AnimatePresence>
        {activeSquad && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setActiveSquad(null)}>
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} onClick={e => e.stopPropagation()} className="bg-[#1E1B17] border-t sm:border border-ndfm-gold/20 sm:rounded-2xl w-full max-w-[500px] h-[80vh] sm:h-[500px] flex flex-col">
              {/* Chat Header */}
              <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0">
                <span className="text-[20px]">{(CATEGORY_CONFIG[activeSquad.category] || CATEGORY_CONFIG.oracion).emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-sans font-bold text-[14px] text-white truncate">{activeSquad.name}</p>
                  <p className="font-sans text-[10px] text-white/35">{memberCount(activeSquad)} miembros</p>
                </div>
                <button onClick={() => setActiveSquad(null)} className="text-white/40"><X size={18} /></button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {messages.length === 0 && (
                  <p className="text-center font-sans text-[12px] text-white/30 py-10">No hay mensajes aún. ¡Empieza la conversación!</p>
                )}
                {messages.map((m, i) => {
                  const isMe = m.user_email === user?.email;
                  return (
                    <div key={m.id || i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${isMe ? "bg-ndfm-gold/20 border border-ndfm-gold/20" : "bg-white/[0.05] border border-white/[0.06]"}`}>
                        {!isMe && <p className="font-sans text-[9px] text-ndfm-gold/70 font-bold mb-0.5">{m.user_name}</p>}
                        <p className="font-sans text-[12px] text-white/80">{m.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input */}
              <div className="px-4 py-3 border-t border-white/[0.06] flex gap-2 shrink-0">
                <input
                  value={msgText}
                  onChange={e => setMsgText(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 px-4 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white font-sans text-[12px] focus:border-ndfm-gold/50 outline-none"
                />
                <button onClick={sendMessage} disabled={!msgText.trim()} className="w-10 h-10 rounded-xl bg-ndfm-gold flex items-center justify-center text-ndfm-dark shrink-0 hover:bg-ndfm-gold-light transition-colors">
                  <Send size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}