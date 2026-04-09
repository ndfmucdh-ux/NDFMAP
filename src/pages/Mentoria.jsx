import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { BookOpen, UserPlus, MessageCircle, Send, X, Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function Mentoria() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [solicitudes, setSolicitudes] = useState([]);
  const [form, setForm] = useState({ area: "Crecimiento Espiritual", goals: "" });
  const [requesting, setRequesting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Chat states
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  const areas = ["Crecimiento Espiritual", "Matrimonio", "Finanzas Bíblicas", "Liderazgo", "Jóvenes"];

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    try {
      const data = await base44.entities.MentoriaSolicitud.list("-created_date", 50);
      if (isAdmin) setSolicitudes(data);
      else setSolicitudes(data.filter(d => d.user_email === user.email || d.mentor_email === user.email));
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user, isAdmin]);

  const loadChat = async (solicitud) => {
    setActiveChat(solicitud);
    try {
      const msgs = await base44.entities.MensajeChat.filter({ canal: `mentoria_${solicitud.id}` }, "-created_date", 50);
      setMessages(msgs.reverse());
    } catch(e) {}
  };

  const handleSendMsg = async () => {
    if (!chatInput.trim() || !activeChat) return;
    try {
      const newMsg = await base44.entities.MensajeChat.create({
        canal: `mentoria_${activeChat.id}`,
        user_email: user.email,
        user_name: user.full_name || "Usuario",
        text: chatInput,
        reactions: []
      });
      setMessages([...messages, newMsg]);
      setChatInput("");
    } catch(e) { alert("Error enviando mensaje"); }
  };

  const handleRequest = async () => {
    if (!form.goals.trim()) return;
    setRequesting(true);
    try {
      await base44.entities.MentoriaSolicitud.create({
        user_name: user.full_name || user.profile_name || "Usuario",
        user_email: user.email,
        area: form.area,
        goals: form.goals,
        status: "pendiente"
      });
      
      // Ganar puntos
      const me = await base44.auth.me();
      if (me) {
        await base44.auth.updateMe({ points: (me.points || 0) + 50 }); // 50 pts por solicitar mentoria
      }

      alert("Solicitud de mentoría enviada con éxito. ¡Ganaste 50 Puntos de Fe!");
      setForm({ area: "Crecimiento Espiritual", goals: "" });
      loadData();
    } catch(e) { alert("Error al enviar solicitud."); }
    setRequesting(false);
  };

  const handleAccept = async (id) => {
    await base44.entities.MentoriaSolicitud.update(id, {
      status: "activa",
      mentor_email: user.email,
      mentor_name: user.full_name
    });
    loadData();
  };

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen text-center py-48">
         <Nav />
         <h2 className="font-serif font-bold text-white text-[24px]">Inicia Sesión</h2>
         <p className="text-white/50 mt-4">Debes iniciar sesión para acceder al programa de mentoría.</p>
         <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />
      <div className="relative bg-ndfm-deeper py-28 pt-36 px-6 text-center">
        <div className="max-w-[680px] mx-auto">
          <BackButton />
          <div className="mt-8">
            <span className="inline-block bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-5">DISCIPULADO</span>
            <h1 className="font-serif font-black text-white mb-4" style={{ fontSize: "clamp(32px,5vw,52px)" }}>Programa de Mentoría</h1>
            <div className="w-8 h-0.5 bg-ndfm-gold mx-auto mb-5" />
            <p className="font-serif text-white/65 text-[17px] leading-relaxed">Camina acompañado. Solicita un mentor para guiarte en tu desarrollo espiritual y personal.</p>
          </div>
        </div>
      </div>

      <div className="py-16 px-6 lg:px-20 max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-10">
          
          <div className="space-y-10">
            {!isAdmin && (
              <div className="bg-ndfm-surface border border-[rgba(209,171,92,0.2)] rounded-3xl p-8 shadow-2xl">
                <h2 className="font-serif font-bold text-white text-[22px] mb-6 flex items-center gap-2"><UserPlus className="text-ndfm-gold"/> Solicitar Mentor</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Área de Mentoría</label>
                    <select value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold">
                      {areas.map(a => <option key={a} value={a} className="bg-ndfm-dark">{a}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-2">Metas o Necesidades</label>
                    <textarea value={form.goals} onChange={e => setForm({...form, goals: e.target.value})} placeholder="¿Qué esperas lograr con esta mentoría?..." rows={4} className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] focus:outline-none focus:border-ndfm-gold resize-none" />
                  </div>
                  <button onClick={handleRequest} disabled={requesting || !form.goals} className="w-full py-4 rounded-xl bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all mt-2">
                    Enviar Solicitud
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="font-serif font-bold text-white text-[20px] mb-4 flex items-center gap-2">
                <Shield className="text-ndfm-gold" size={18} />
                {isAdmin ? "Solicitudes de Miembros (Admin)" : "Mis Procesos de Mentoría"}
              </h3>
              {loading ? (
                 <div className="animate-pulse space-y-4"><div className="h-32 bg-white/5 rounded-2xl" /></div>
              ) : solicitudes.length === 0 ? (
                <div className="bg-black/20 border border-white/5 rounded-2xl p-8 text-center">
                  <BookOpen size={32} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/50 text-[14px]">No hay procesos de mentoría activos.</p>
                </div>
              ) : (
                solicitudes.map(s => (
                  <div key={s.id} className="bg-ndfm-surface border border-[rgba(209,171,92,0.15)] rounded-2xl p-6 group">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-sans text-[10px] font-bold text-ndfm-gold uppercase tracking-wider bg-ndfm-gold/10 px-3 py-1 rounded-full">{s.area}</span>
                        <h4 className="font-serif font-bold text-white text-[16px] mt-3">Mentoreado: {s.user_name}</h4>
                      </div>
                      <span className={`font-sans text-[10px] font-bold px-2 py-1 rounded uppercase ${s.status === 'activa' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {s.status}
                      </span>
                    </div>
                    <p className="font-sans text-[12px] text-white/60 mb-4 bg-black/20 p-3 rounded-lg border border-white/5 italic">"{s.goals}"</p>
                    
                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      {s.status === 'activa' ? (
                        <p className="font-sans text-[11px] text-ndfm-gold font-bold">Mentor: {s.mentor_name}</p>
                      ) : isAdmin ? (
                        <button onClick={() => handleAccept(s.id)} className="font-sans text-[11px] font-bold bg-ndfm-gold text-ndfm-dark px-4 py-2 rounded-full hover:bg-ndfm-gold-light transition-colors">Aceptar como Mentor</button>
                      ) : (
                        <p className="font-sans text-[11px] text-white/40">Esperando asignación...</p>
                      )}
                      
                      {s.status === 'activa' && (
                         <button onClick={() => loadChat(s)} className="flex items-center gap-1 font-sans text-[11px] font-bold text-white/50 hover:text-white border border-white/20 px-3 py-1.5 rounded-full transition-colors">
                           <MessageCircle size={12}/> Abrir Chat
                         </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Panel: Chat */}
          <div className="bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden flex flex-col relative shadow-2xl h-[600px] md:h-[700px] lg:h-auto">
            {activeChat ? (
              <>
                <div className="p-6 border-b border-white/10 bg-black/20 flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="font-serif font-bold text-white text-[18px]">Chat de Mentoría</h2>
                    <p className="font-sans text-[12px] text-ndfm-gold mt-1">Mentor: {activeChat.mentor_name} | Aprendiz: {activeChat.user_name}</p>
                  </div>
                  <button onClick={() => setActiveChat(null)} className="p-2 bg-white/5 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                  {messages.length === 0 ? (
                    <p className="text-white/30 text-[13px] text-center mt-10">Envía el primer mensaje para comenzar la mentoría.</p>
                  ) : (
                    messages.map(m => {
                      const isMe = m.user_email === user.email;
                      return (
                        <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                           <span className="font-sans text-[10px] text-white/30 mb-1 px-1">{isMe ? 'Tú' : m.user_name}</span>
                           <div className={`px-4 py-3 rounded-2xl max-w-[85%] font-serif text-[14px] leading-relaxed ${isMe ? 'bg-ndfm-gold text-ndfm-dark rounded-br-sm' : 'bg-white/10 text-white rounded-bl-sm border border-white/5'}`}>
                             {m.text}
                           </div>
                        </div>
                      );
                    })
                  )}
                </div>
                
                <div className="p-4 border-t border-white/10 bg-black/20 shrink-0">
                  <div className="flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-full p-1.5 pl-4 focus-within:border-ndfm-gold transition-colors">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMsg()} placeholder="Escribe un mensaje..." className="flex-1 bg-transparent text-[14px] font-serif text-white focus:outline-none placeholder:text-white/30" />
                    <button onClick={handleSendMsg} disabled={!chatInput.trim()} className="w-10 h-10 rounded-full bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-50 shrink-0 transition-colors">
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-50">
                <MessageCircle size={64} className="text-white/20 mb-4" />
                <h3 className="font-serif font-bold text-white text-[22px] mb-2">Sala de Mentoría</h3>
                <p className="font-sans text-[13px] text-white/50">Selecciona un proceso de mentoría activo para conversar en privado con tu mentor o aprendiz.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}