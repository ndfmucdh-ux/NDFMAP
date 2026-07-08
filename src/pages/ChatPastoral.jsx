import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import { MessageCircle, Send, X, ShieldAlert, Heart, CheckCircle2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import AiPastoralChat from "../components/pastoral/AiPastoralChat";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function ChatPastoral() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [conversaciones, setConversaciones] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [showAi, setShowAi] = useState(false);
  const messagesEndRef = useRef(null);

  const loadConversations = async () => {
    if (!user) return;
    try {
      if (isAdmin) {
        const chats = await base44.entities.ConversacionPastoral.list("-last_updated", 100);
        setConversaciones(chats);
      } else {
        const misChats = await base44.entities.ConversacionPastoral.filter({ user_email: user.email }, "-last_updated", 10);
        if (misChats.length > 0) {
          setActiveChat(misChats[0]);
          loadMessages(misChats[0].id);
        } else {
          // Create initial conversation if doesn't exist
          const newChat = await base44.entities.ConversacionPastoral.create({
            user_email: user.email,
            user_name: user.full_name || "Usuario",
            last_message: "Conversación iniciada",
            last_updated: new Date().toISOString()
          });
          setActiveChat(newChat);
          loadMessages(newChat.id);
        }
      }
    } catch(e) {}
  };

  useEffect(() => { loadConversations(); }, [user]);

  const loadMessages = async (chatId) => {
    try {
      const msgs = await base44.entities.MensajePastoral.filter({ conversacion_id: chatId }, "-date", 100);
      setMensajes(msgs.reverse());
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch(e) {}
  };

  const selectChat = (chat) => {
    setActiveChat(chat);
    loadMessages(chat.id);
  };

  const handleSendMsg = async () => {
    if (!chatInput.trim() || !activeChat) return;
    try {
      const messageText = chatInput.trim();
      const tempMsg = {
        id: `temp_${Date.now()}`,
        conversacion_id: activeChat.id,
        conversation_user_email: activeChat.user_email,
        sender_email: user.email,
        sender_name: isAdmin ? `Líder Pastoral (${user.full_name})` : user.full_name,
        text: messageText,
        date: new Date().toISOString()
      };
      setMensajes(prev => [...prev, tempMsg]);
      setChatInput("");
      const newMsg = await base44.entities.MensajePastoral.create(tempMsg);
      setMensajes(prev => prev.map(m => m.id === tempMsg.id ? newMsg : m));
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      
      // Update last message
      await base44.entities.ConversacionPastoral.update(activeChat.id, {
        last_message: newMsg.text,
        last_updated: newMsg.date,
        status: "abierta"
      });
      if (isAdmin) loadConversations();
    } catch(e) {
      setMensajes(prev => prev.filter(m => !String(m.id).startsWith('temp_')));
      toast.error("Error enviando mensaje");
    }
  };

  const closeChat = async () => {
    if (!activeChat) return;
    await base44.entities.ConversacionPastoral.update(activeChat.id, { status: "cerrada" });
    setActiveChat({ ...activeChat, status: "cerrada" });
    if (isAdmin) loadConversations();
  };

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen text-center py-48">
         <Nav />
         <ShieldAlert size={48} className="text-ndfm-gold mx-auto mb-4" />
         <h2 className="font-serif font-bold text-white text-[24px]">Inicia Sesión</h2>
         <p className="text-white/50 mt-4 max-w-[400px] mx-auto">Debes iniciar sesión para comunicarte confidencialmente con nuestro equipo pastoral.</p>
         <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="mt-8 bg-ndfm-gold text-ndfm-dark px-8 py-3 rounded-full font-bold font-sans text-[13px]">Iniciar Sesión</button>
         <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <div className="relative bg-ndfm-deeper py-24 pt-32 px-6 text-center shrink-0">
        <div className="max-w-[800px] mx-auto">
          <BackButton />
          <div className="mt-6">
            <h1 className="font-serif font-black text-white mb-3" style={{ fontSize: "clamp(28px,4vw,40px)" }}>Consejería Pastoral</h1>
            <p className="font-serif text-white/65 text-[15px] leading-relaxed max-w-[600px] mx-auto">Un espacio privado, confidencial y directo con el equipo de liderazgo de Nación de Fe Michigan.</p>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 pt-4">
        <MinistryDailyQuest
          ministryId="chat-pastoral"
          questTitle="Conexión Pastoral"
          questDescription="Envía una palabra de ánimo o comparte una petición con el equipo pastoral"
          xpReward={20}
        />
      </div>
      <div className="flex-1 w-full max-w-[1200px] mx-auto p-4 lg:p-8">
        {/* AI Assistant Toggle */}
        <div className="flex justify-end mb-4">
          <button onClick={() => setShowAi(!showAi)}
            className={`flex items-center gap-2 font-sans text-[12px] font-bold px-5 py-2.5 rounded-full border transition-all ${showAi ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'text-ndfm-gold border-ndfm-gold/30 hover:bg-ndfm-gold/10'}`}>
            <Sparkles size={14} /> {showAi ? 'Chat Pastoral' : 'Asistente IA Bíblico'}
          </button>
        </div>

        {showAi ? (
          <AiPastoralChat onClose={() => setShowAi(false)} />
        ) : (
        <div className="bg-ndfm-surface border border-white/10 rounded-3xl overflow-hidden flex h-[65vh] shadow-2xl">
          
          {/* Admin Sidebar List */}
          {isAdmin && (
            <div className={`w-full md:w-1/3 border-r border-white/10 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-5 border-b border-white/5 bg-black/20 shrink-0">
                <h2 className="font-serif font-bold text-white text-[16px] flex items-center gap-2">
                  <MessageCircle size={16} className="text-ndfm-gold" /> Casos Abiertos
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
                {conversaciones.length === 0 && <p className="text-center text-white/40 text-[12px] p-4">No hay conversaciones activas.</p>}
                {conversaciones.map(c => (
                  <button key={c.id} onClick={() => selectChat(c)} className={`w-full text-left p-4 rounded-xl border transition-all ${activeChat?.id === c.id ? 'bg-ndfm-gold/10 border-ndfm-gold/30' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-serif font-bold text-[14px] text-white truncate">{c.user_name}</span>
                      <span className="font-sans text-[9px] text-white/40 whitespace-nowrap ml-2">{new Date(c.last_updated).toLocaleDateString()}</span>
                    </div>
                    <p className="font-sans text-[11px] text-white/50 truncate mb-2">{c.last_message}</p>
                    <span className={`font-sans text-[9px] font-bold px-2 py-0.5 rounded uppercase ${c.status === 'abierta' ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/40'}`}>{c.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Window */}
          <div className={`flex-1 flex flex-col ${isAdmin && !activeChat ? 'hidden md:flex' : 'flex'} relative`}>
            {activeChat ? (
              <>
                <div className="p-5 border-b border-white/10 bg-black/20 shrink-0 flex items-center justify-between">
                  <div>
                    <h2 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
                      <Heart size={18} className="text-ndfm-gold" /> {isAdmin ? activeChat.user_name : "Equipo Pastoral NDFM"}
                    </h2>
                    <p className="font-sans text-[11px] text-white/50 mt-1">Tus mensajes son 100% confidenciales.</p>
                  </div>
                  {isAdmin && (
                    <button onClick={closeChat} disabled={activeChat.status === "cerrada"} className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full font-sans text-[11px] font-bold transition-colors disabled:opacity-50">
                      <CheckCircle2 size={12}/> {activeChat.status === "cerrada" ? "Cerrado" : "Resolver"}
                    </button>
                  )}
                  {isAdmin && <button onClick={() => setActiveChat(null)} className="md:hidden p-2 text-white/50 hover:text-white"><X size={18}/></button>}
                </div>

                <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/10">
                  <div className="text-center py-6 mb-4">
                    <span className="bg-ndfm-gold/10 text-ndfm-gold font-sans text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider border border-ndfm-gold/20">Inicio del Chat Protegido</span>
                  </div>
                  {mensajes.map(m => {
                    const isMe = m.sender_email === user.email;
                    return (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                         <span className="font-sans text-[10px] text-white/30 mb-1 px-1">{isMe ? 'Tú' : m.sender_name}</span>
                         <div className={`px-5 py-3.5 rounded-2xl max-w-[85%] font-serif text-[15px] leading-relaxed shadow-sm ${isMe ? 'bg-ndfm-gold text-ndfm-dark rounded-br-sm' : 'bg-white/10 text-white rounded-bl-sm border border-white/5'}`}>
                           {m.text}
                         </div>
                      </motion.div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t border-white/10 bg-black/20 shrink-0">
                  {activeChat.status === "cerrada" && !isAdmin ? (
                    <div className="text-center p-3 bg-white/5 rounded-xl border border-white/10 text-white/50 font-sans text-[12px]">
                      Este caso ha sido marcado como resuelto. Envía un nuevo mensaje para reabrirlo.
                    </div>
                  ) : null}
                  
                  <div className="flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-2xl p-1.5 pl-4 focus-within:border-ndfm-gold transition-colors mt-2">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMsg()} placeholder="Escribe tu mensaje confidencial..." className="flex-1 bg-transparent text-[14px] font-serif text-white focus:outline-none placeholder:text-white/30" />
                    <button onClick={handleSendMsg} disabled={!chatInput.trim()} className="w-10 h-10 rounded-xl bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-50 shrink-0 transition-colors shadow-lg">
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-center p-10 opacity-50">
                 <ShieldAlert size={64} className="text-white/20 mb-4" />
                 <h3 className="font-serif font-bold text-white text-[24px] mb-2">Canal Seguro</h3>
                 <p className="font-sans text-[14px] text-white/50 max-w-[300px]">Selecciona una conversación del panel izquierdo para asistir pastoralmente.</p>
               </div>
            )}
          </div>
        </div>
        )}
      </div>
      <Footer />
    </div>
  );
}