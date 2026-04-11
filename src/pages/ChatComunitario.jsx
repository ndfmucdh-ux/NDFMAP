import React, { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Send, Hash, MessageCircle, Smile, User, Check, Trash2 } from "lucide-react";
import { format } from "date-fns";
import PullToRefresh from "../components/PullToRefresh";

const CANALES = [
  { id: "General", name: "General", desc: "Chat abierto para toda la comunidad" },
  { id: "Oracion", name: "Oración", desc: "Comparte y únete en oración" },
  { id: "Discipulado", name: "Discipulado", desc: "Estudios bíblicos y crecimiento espiritual" },
  { id: "Eventos", name: "Eventos", desc: "Coordinación y avisos de próximos eventos" }
];

const EMOJIS = ["👍", "❤️", "🙏", "🔥", "🙌"];

export default function ChatComunitario() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [activeChannel, setActiveChannel] = useState(CANALES[0]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef(null);

  const loadMessages = async () => {
    try {
      const data = await base44.entities.MensajeChat.filter({ canal: activeChannel.id }, "created_date", 100);
      setMessages(data);
      scrollToBottom();
    } catch(e) {}
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000); // Poll every 3 seconds for real-time feel
    return () => clearInterval(interval);
  }, [activeChannel.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !user) return;
    
    const newMsg = {
      canal: activeChannel.id,
      user_email: user.email,
      user_name: user.profile_name || user.full_name,
      user_avatar: user.avatar_url || "",
      text: inputText,
      reactions: []
    };
    
    setInputText("");
    // Optimistic update
    setMessages(prev => [...prev, { ...newMsg, created_date: new Date().toISOString() }]);
    scrollToBottom();
    
    try {
      await base44.entities.MensajeChat.create(newMsg);
      loadMessages();
    } catch(err) {
      console.error(err);
    }
  };

  const handleReaction = async (msg, emoji) => {
    if (!user) return;
    let currentReactions = msg.reactions || [];
    
    // Toggle reaction
    const existingIdx = currentReactions.findIndex(r => r.emoji === emoji && r.user_email === user.email);
    if (existingIdx >= 0) {
      currentReactions.splice(existingIdx, 1);
    } else {
      currentReactions.push({ emoji, user_email: user.email });
    }

    // Optimistic update
    setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, reactions: currentReactions } : m));

    try {
      await base44.entities.MensajeChat.update(msg.id, { reactions: currentReactions });
    } catch (e) {
      loadMessages(); // Revert on fail
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este mensaje?")) return;
    await base44.entities.MensajeChat.delete(id);
    loadMessages();
  };

  // Helper to highlight mentions @name
  const formatTextWithMentions = (text) => {
    const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
    return parts.map((part, i) => {
      if (part.startsWith("@")) {
        return <span key={i} className="text-ndfm-gold font-bold bg-ndfm-gold/10 px-1 rounded">{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[600px] mx-auto">
            <MessageCircle size={56} className="text-ndfm-gold/50 mx-auto mb-6" />
            <h2 className="font-serif font-black text-white text-[28px] mb-4">Chat Comunitario</h2>
            <p className="font-serif text-white/60 text-[16px] mb-8">Debes iniciar sesión para unirte a las conversaciones de la comunidad.</p>
            <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold">
              Iniciar Sesión
            </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <Nav />
      <MobileHeader title="Chat Comunitario" />
      <PullToRefresh onRefresh={async () => { await loadMessages(); }} className="flex-1 flex flex-col w-full">
        
        <div className="relative bg-ndfm-deeper py-16 lg:py-28 pt-8 lg:pt-36 px-6 text-center overflow-hidden shrink-0">
          <div className="relative z-10 max-w-[680px] mx-auto hidden lg:block mb-4">
            <BackButton />
          </div>
          <EditableHeader 
            pageId="chat-comunitario"
            icon={MessageCircle}
            defaultTag="COMUNIDAD NDFM"
            defaultTitle="Chat Comunitario"
            defaultSubtitle="Conéctate con otros hermanos y ministerios en tiempo real."
            defaultImage="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&q=80"
          />
        </div>
      
      <div className="flex-1 max-w-[1200px] w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
        
        {/* Sidebar Channels */}
        <div className="lg:col-span-1 bg-ndfm-surface border border-white/5 rounded-2xl p-4 flex flex-col shrink-0 overflow-y-auto h-[200px] lg:h-auto">
          <h2 className="font-serif font-bold text-white text-[18px] mb-4 px-2">Canales</h2>
          <div className="space-y-1 flex-1">
            {CANALES.map(c => (
              <button 
                key={c.id} 
                onClick={() => setActiveChannel(c)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 ${activeChannel.id === c.id ? "bg-[rgba(209,171,92,0.15)] text-ndfm-gold" : "text-white/60 hover:bg-white/5 hover:text-white"}`}
              >
                <Hash size={16} className={activeChannel.id === c.id ? "text-ndfm-gold" : "text-white/40"} />
                <div>
                  <span className="block font-sans font-bold text-[14px]">{c.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 bg-ndfm-surface border border-white/5 rounded-2xl flex flex-col overflow-hidden h-[600px] lg:h-[750px]">
          {/* Header */}
          <div className="p-4 border-b border-white/5 bg-black/20 flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-serif font-bold text-white text-[18px] flex items-center gap-2">
                <Hash size={18} className="text-ndfm-gold" /> {activeChannel.name}
              </h3>
              <p className="font-sans text-[12px] text-white/50">{activeChannel.desc}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
            {messages.length === 0 ? (
              <div className="text-center py-20">
                <MessageCircle size={40} className="text-white/20 mx-auto mb-3" />
                <p className="font-sans text-[14px] text-white/40">Sé el primero en enviar un mensaje en este canal.</p>
              </div>
            ) : (
              messages.map(msg => {
                const isMine = msg.user_email === user.email;
                
                // Group reactions by emoji
                const reactionCounts = {};
                (msg.reactions || []).forEach(r => {
                  if (!reactionCounts[r.emoji]) reactionCounts[r.emoji] = { count: 0, me: false };
                  reactionCounts[r.emoji].count++;
                  if (r.user_email === user.email) reactionCounts[r.emoji].me = true;
                });

                return (
                  <div key={msg.id} className={`flex gap-3 ${isMine ? "flex-row-reverse" : "flex-row"} group`}>
                    <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex-shrink-0 flex items-center justify-center overflow-hidden border border-ndfm-gold/30">
                      {msg.user_avatar ? <img src={msg.user_avatar} className="w-full h-full object-cover" /> : <User size={14} className="text-ndfm-gold" />}
                    </div>
                    <div className={`max-w-[75%] ${isMine ? "items-end" : "items-start"} flex flex-col`}>
                      <div className="flex items-baseline gap-2 mb-1 px-1">
                        <span className="font-sans text-[12px] font-bold text-white/70">{msg.user_name}</span>
                        {msg.created_date && <span className="font-sans text-[10px] text-white/30">{format(new Date(msg.created_date), "HH:mm")}</span>}
                      </div>
                      
                      <div className={`relative px-4 py-2.5 rounded-2xl text-[14px] font-sans leading-relaxed ${isMine ? "bg-ndfm-gold text-ndfm-dark rounded-tr-sm" : "bg-white/10 text-white border border-white/5 rounded-tl-sm"}`}>
                        {formatTextWithMentions(msg.text)}
                        
                        {/* Quick Action Delete */}
                        {(isAdmin || isMine) && (
                          <button onClick={() => handleDelete(msg.id)} className="absolute -top-3 -right-3 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>

                      {/* Reactions Display & Picker */}
                      <div className={`flex flex-wrap items-center gap-1 mt-1.5 ${isMine ? "justify-end" : "justify-start"} opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100`}>
                        {Object.entries(reactionCounts).map(([emoji, data]) => (
                          <button 
                            key={emoji} 
                            onClick={() => handleReaction(msg, emoji)}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-sans transition-colors ${data.me ? "bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/30" : "bg-white/5 text-white/60 border border-white/10 hover:bg-white/10"}`}
                          >
                            {emoji} {data.count}
                          </button>
                        ))}
                        
                        <div className="relative inline-block group/picker">
                          <button className="p-1 rounded-full text-white/30 hover:text-ndfm-gold hover:bg-white/5 transition-colors">
                            <Smile size={14} />
                          </button>
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover/picker:flex bg-ndfm-deeper border border-white/10 rounded-full shadow-lg p-1 gap-1 z-10">
                            {EMOJIS.map(e => (
                              <button key={e} onClick={() => handleReaction(msg, e)} className="w-7 h-7 flex items-center justify-center hover:bg-white/10 rounded-full text-[14px] transition-colors">{e}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-black/20 border-t border-white/5 shrink-0">
            <form onSubmit={handleSend} className="flex items-center gap-3">
              <input 
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder={`Escribe en #${activeChannel.name.toLowerCase()}... Usa @ para mencionar.`}
                className="flex-1 bg-white/5 border border-white/10 text-white font-sans text-[14px] px-5 py-3 rounded-full focus:outline-none focus:border-ndfm-gold transition-colors placeholder:text-white/30"
              />
              <button 
                type="submit"
                disabled={!inputText.trim()}
                className="w-12 h-12 rounded-full bg-ndfm-gold text-ndfm-dark flex items-center justify-center shadow-gold hover:bg-ndfm-gold-light transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <Send size={18} className="ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
      </PullToRefresh>
    </div>
  );
}