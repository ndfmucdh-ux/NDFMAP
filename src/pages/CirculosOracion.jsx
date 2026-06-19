import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { Users, Lock, Plus, MessageCircle, Heart, X, Send, UserPlus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function CirculosOracion() {
  const { user } = useAuth();
  const [circulos, setCirculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  
  const [activeCircle, setActiveCircle] = useState(null);
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState("");
  const [circleTab, setCircleTab] = useState("chat");
  const [addMemberEmail, setAddMemberEmail] = useState("");

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const data = await base44.entities.CirculoOracion.list("-created_date", 50);
      setCirculos(data);
    } catch(e) {
      toast.error("No se pudieron cargar los círculos.");
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);

  const loadChat = async (circulo) => {
    setActiveCircle(circulo);
    try {
      const messages = await base44.entities.MensajeChat.filter({ canal: `circulo_${circulo.id}` }, "-created_date", 50);
      setChat(messages.reverse());
    } catch(e) {
      toast.error("No se pudo cargar el chat del círculo.");
    }
  };

  const handleCreate = async () => {
    if (!form.name) return;
    try {
      await base44.entities.CirculoOracion.create({
        name: form.name,
        description: form.description,
        leader_email: user.email,
        leader_name: user.full_name || "Usuario",
        members: [user.email]
      });
      setShowForm(false);
      setForm({ name: "", description: "" });
      loadData();
    } catch(e) { toast.error("Error al crear círculo."); }
  };

  const handleJoin = async (circulo) => {
    if (circulo.members.includes(user.email)) return;
    try {
      await base44.entities.CirculoOracion.update(circulo.id, {
        members: [...circulo.members, user.email]
      });
      loadData();
      toast.success("Te uniste al círculo.");
    } catch (e) { console.error(e); toast.error("No se pudo unir. Intenta de nuevo."); }
  };

  const handleSend = async () => {
    if(!msg.trim() || !activeCircle) return;
    try {
      const newMsg = await base44.entities.MensajeChat.create({
        canal: `circulo_${activeCircle.id}`,
        user_email: user.email,
        user_name: user.full_name || "Usuario",
        text: msg,
        reactions: []
      });
      setChat([...chat, newMsg]);
      setMsg("");
    } catch(e) {
      toast.error("No se pudo enviar el mensaje.");
    }
  };

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen text-center py-48">
         <Nav />
         <h2 className="font-serif font-bold text-white text-[24px]">Inicia Sesión</h2>
         <p className="text-white/50 mt-4">Debes iniciar sesión para usar los círculos de oración.</p>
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
        <MobileHeader title="Círculos" />
        <EditableHeader 
          pageId="circulos-oracion"
          icon={Lock}
          defaultTag="CONFIDENCIAL"
          defaultTitle="Círculos de Estudio y Oración"
          defaultSubtitle="Grupos cerrados para intercesión y crecimiento. Comparte devocionales y tus peticiones más profundas en un entorno íntimo y seguro."
          defaultImage="https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=1600&q=80"
        />
      </div>

      <div className="pt-8 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <MinistryDailyQuest
          ministryId="circulos"
          questTitle="Intercesor Fiel"
          questDescription="Ora por al menos 3 peticiones de tu círculo hoy"
          xpReward={35}
        />
      </div>

      <div className="py-12 px-6 lg:px-20 max-w-[1200px] mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Left: Lista de Círculos */}
        <div className="w-full lg:w-1/3">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif font-bold text-white text-[20px]">Tus Círculos</h2>
            <button onClick={() => setShowForm(true)} className="p-2 bg-ndfm-gold/20 text-ndfm-gold rounded-full hover:bg-ndfm-gold hover:text-ndfm-dark transition-colors">
              <Plus size={18} />
            </button>
          </div>
          
          <div className="space-y-3">
            {loading ? (
              <div className="animate-pulse h-24 bg-white/5 rounded-2xl" />
            ) : circulos.length === 0 ? (
              <div className="bg-white/5 p-6 rounded-2xl text-center border border-white/5">
                 <p className="font-sans text-[13px] text-white/40">No perteneces a ningún círculo aún. Crea uno nuevo.</p>
              </div>
            ) : circulos.map(c => {
              const isMember = c.members.includes(user.email);
              return (
                <div key={c.id} onClick={() => isMember && loadChat(c)} className={`bg-ndfm-surface border ${activeCircle?.id === c.id ? 'border-ndfm-gold' : 'border-[rgba(209,171,92,0.15)]'} rounded-2xl p-5 cursor-pointer transition-all ${isMember ? 'hover:border-ndfm-gold/50' : 'opacity-70'}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-ndfm-dark flex items-center justify-center border border-ndfm-gold/30 shrink-0">
                      <Users size={16} className="text-ndfm-gold" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-white text-[15px]">{c.name}</h3>
                      <p className="font-sans text-[11px] text-white/40">{c.members.length} Intercesores</p>
                    </div>
                  </div>
                  {!isMember && (
                    <button onClick={(e) => { e.stopPropagation(); handleJoin(c); }} className="w-full mt-3 py-2 text-[11px] font-bold bg-white/5 hover:bg-ndfm-gold hover:text-ndfm-dark text-white rounded-lg transition-colors">
                      Unirse al Círculo
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Chat del Círculo */}
        <div className="w-full lg:w-2/3 h-[600px] bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden flex flex-col relative shadow-2xl">
          {activeCircle ? (
            <>
              <div className="p-6 border-b border-white/10 bg-black/20 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="font-serif font-bold text-white text-[20px] flex items-center gap-2"><Lock size={16} className="text-ndfm-gold" /> {activeCircle.name}</h2>
                  <p className="font-sans text-[12px] text-white/50 mt-1">{activeCircle.description}</p>
                </div>
                <div className="bg-ndfm-gold/10 px-3 py-1 rounded-full text-ndfm-gold font-sans text-[11px] font-bold flex items-center gap-2">
                  <Heart size={12} className="fill-ndfm-gold"/> Sala Privada
                </div>
              </div>

              <div className="flex border-b border-white/5 bg-black/10 shrink-0">
                <button onClick={() => setCircleTab("chat")} className={`flex-1 py-3 text-[13px] font-bold font-sans border-b-2 transition-colors ${circleTab === "chat" ? "border-ndfm-gold text-ndfm-gold" : "border-transparent text-white/40 hover:text-white"}`}>Chat Grupal</button>
                <button onClick={() => setCircleTab("peticiones")} className={`flex-1 py-3 text-[13px] font-bold font-sans border-b-2 transition-colors ${circleTab === "peticiones" ? "border-ndfm-gold text-ndfm-gold" : "border-transparent text-white/40 hover:text-white"}`}>Peticiones</button>
                <button onClick={() => setCircleTab("miembros")} className={`flex-1 py-3 text-[13px] font-bold font-sans border-b-2 transition-colors ${circleTab === "miembros" ? "border-ndfm-gold text-ndfm-gold" : "border-transparent text-white/40 hover:text-white"}`}>Miembros ({activeCircle.members.length})</button>
              </div>
              
              <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                {circleTab === "miembros" && (
                  <div className="space-y-3">
                    {/* Add Member (leader only) */}
                    {activeCircle.leader_email === user.email && (
                      <div className="bg-ndfm-gold/5 border border-ndfm-gold/20 rounded-xl p-4 mb-4">
                        <p className="font-sans text-[11px] font-bold text-ndfm-gold uppercase tracking-wider mb-3">Agregar Miembro</p>
                        <div className="flex gap-2">
                          <input
                            value={addMemberEmail}
                            onChange={e => setAddMemberEmail(e.target.value)}
                            placeholder="Email del miembro..."
                            className="flex-1 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold"
                          />
                          <button
                            onClick={async () => {
                              const email = addMemberEmail.trim().toLowerCase();
                              if (!email || activeCircle.members.includes(email)) {
                                toast.error(email ? "Este miembro ya está en el círculo." : "Ingresa un email.");
                                return;
                              }
                              try {
                                await base44.entities.CirculoOracion.update(activeCircle.id, {
                                  members: [...activeCircle.members, email]
                                });
                                setActiveCircle({ ...activeCircle, members: [...activeCircle.members, email] });
                                setAddMemberEmail("");
                                loadData();
                                toast.success("Miembro agregado.");
                              } catch (e) { console.error(e); toast.error("No se pudo agregar el miembro."); }
                            }}
                            className="px-4 py-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] rounded-lg hover:bg-ndfm-gold-light transition-colors flex items-center gap-1.5"
                          >
                            <UserPlus size={14} /> Agregar
                          </button>
                        </div>
                      </div>
                    )}
                    {activeCircle.members.map(m => (
                       <div key={m} className="bg-white/5 border border-white/10 p-3 rounded-xl flex items-center justify-between gap-3">
                         <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center"><Users size={14} className="text-ndfm-gold"/></div>
                           <div>
                             <span className="font-sans text-[13px] text-white">{m}</span>
                             {m === activeCircle.leader_email && <span className="ml-2 font-sans text-[9px] text-ndfm-gold bg-ndfm-gold/10 px-2 py-0.5 rounded-full">Líder</span>}
                           </div>
                         </div>
                         {activeCircle.leader_email === user.email && m !== user.email && (
                           <button
                             onClick={async () => {
                               if (!confirm(`¿Remover a ${m} del círculo?`)) return;
                               const updated = activeCircle.members.filter(x => x !== m);
                               try {
                                 await base44.entities.CirculoOracion.update(activeCircle.id, { members: updated });
                                 setActiveCircle({ ...activeCircle, members: updated });
                                 loadData();
                                 toast.success("Miembro removido.");
                               } catch (e) { console.error(e); toast.error("No se pudo remover el miembro."); }
                             }}
                             className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                           >
                             <Trash2 size={14} />
                           </button>
                         )}
                       </div>
                    ))}
                  </div>
                )}
                {circleTab === "peticiones" && (
                  <div className="space-y-4">
                     <p className="text-center font-serif text-[14px] text-white/50 py-10">
                       Para compartir un devocional en este círculo para su estudio, simplemente copia el enlace del devocional y pégalo en el chat grupal.
                     </p>
                  </div>
                )}
                {circleTab === "chat" && chat.map(m => {
                  const isMe = m.user_email === user.email;
                  return (
                    <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                       <span className="font-sans text-[10px] text-white/30 mb-1 px-1">{isMe ? 'Tú' : m.user_name}</span>
                       <div className={`px-4 py-3 rounded-2xl max-w-[80%] font-serif text-[14px] leading-relaxed ${isMe ? 'bg-ndfm-gold text-ndfm-dark rounded-br-sm' : 'bg-white/10 text-white rounded-bl-sm border border-white/5'}`}>
                         {m.text}
                       </div>
                    </div>
                  );
                })}
              </div>
              
              {circleTab === "chat" && (
                <div className="p-4 border-t border-white/10 bg-black/20 shrink-0">
                  <div className="flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-full p-1.5 pl-4 focus-within:border-ndfm-gold transition-colors shadow-inner">
                    <input value={msg} onChange={e => setMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Comparte un enlace de devocional, petición o palabra de ánimo..." className="flex-1 bg-transparent text-[14px] font-serif text-white focus:outline-none placeholder:text-white/30" />
                    <button onClick={handleSend} disabled={!msg.trim()} className="w-10 h-10 rounded-full bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-50 shrink-0 transition-colors">
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-50">
              <Heart size={64} className="text-white/20 mb-4" />
              <h3 className="font-serif font-bold text-white text-[24px] mb-2">Selecciona un Círculo</h3>
              <p className="font-sans text-[13px] text-white/50">Únete a un círculo de oración para ver las peticiones confidenciales y orar junto a tus hermanos.</p>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.85)] flex items-center justify-center p-6 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-3xl p-8 max-w-[500px] w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-white text-[20px]">Crear Círculo de Oración</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-white/10 text-white/40"><X size={18}/></button>
            </div>
            <div className="space-y-4">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nombre del Círculo (Ej: Intercesores Matrimonios)" className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-serif focus:outline-none focus:border-ndfm-gold" />
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Propósito del círculo..." rows={3} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold resize-none" />
              <button onClick={handleCreate} disabled={!form.name} className="w-full py-3.5 mt-2 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
                Abrir Círculo Confidencial
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}