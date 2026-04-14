import React, { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Send, Hash, MessageCircle, Smile, User, Trash2, Image as ImageIcon, Paperclip, ChevronDown, Users, Flame, Star, ArrowDown } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const CANALES = [
  { id: "General", name: "General", desc: "Chat abierto para toda la comunidad", icon: "💬", color: "from-amber-500 to-orange-600" },
  { id: "Oracion", name: "Oración", desc: "Comparte y únete en oración", icon: "🙏", color: "from-purple-500 to-violet-600" },
  { id: "Discipulado", name: "Discipulado", desc: "Estudios bíblicos y crecimiento", icon: "📖", color: "from-sky-500 to-blue-600" },
  { id: "Eventos", name: "Eventos", desc: "Coordinación de próximos eventos", icon: "📅", color: "from-emerald-500 to-teal-600" },
  { id: "Jovenes", name: "Jóvenes", desc: "YouthVerse community", icon: "🔥", color: "from-pink-500 to-rose-600" },
  { id: "Testimonios", name: "Testimonios", desc: "Comparte lo que Dios hizo", icon: "⭐", color: "from-yellow-500 to-amber-600" },
];

const EMOJIS = ["👍", "❤️", "🙏", "🔥", "🙌", "😂", "🎉", "💪"];

export default function ChatComunitario() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [activeChannel, setActiveChannel] = useState(CANALES[0]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [onlineCount] = useState(Math.floor(Math.random() * 15) + 3);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const loadMessages = async () => {
    const data = await base44.entities.MensajeChat.filter({ canal: activeChannel.id }, "created_date", 100);
    setMessages(data);
  };

  useEffect(() => {
    loadMessages();
    const unsub = base44.entities.MensajeChat.subscribe((event) => {
      if (event.type === 'create' && event.data?.canal === activeChannel.id) {
        setMessages(prev => [...prev, event.data]);
      } else if (event.type === 'delete') {
        setMessages(prev => prev.filter(m => m.id !== event.id));
      } else if (event.type === 'update') {
        setMessages(prev => prev.map(m => m.id === event.id ? event.data : m));
      }
    });
    return unsub;
  }, [activeChannel.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !user) return;
    const text = inputText;
    setInputText("");
    setShowEmojiPicker(false);
    await base44.entities.MensajeChat.create({
      canal: activeChannel.id,
      user_email: user.email,
      user_name: user.profile_name || user.full_name,
      user_avatar: user.avatar_url || "",
      text,
      reactions: []
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.MensajeChat.create({
      canal: activeChannel.id,
      user_email: user.email,
      user_name: user.profile_name || user.full_name,
      user_avatar: user.avatar_url || "",
      text: `📷 [Imagen](${file_url})`,
      reactions: []
    });
    setUploading(false);
  };

  const handleReaction = async (msg, emoji) => {
    if (!user) return;
    let currentReactions = [...(msg.reactions || [])];
    const idx = currentReactions.findIndex(r => r.emoji === emoji && r.user_email === user.email);
    if (idx >= 0) currentReactions.splice(idx, 1);
    else currentReactions.push({ emoji, user_email: user.email });
    setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, reactions: currentReactions } : m));
    await base44.entities.MensajeChat.update(msg.id, { reactions: currentReactions });
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este mensaje?")) return;
    await base44.entities.MensajeChat.delete(id);
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  const renderMessageContent = (text) => {
    // Handle image links
    const imgMatch = text.match(/📷 \[Imagen\]\((https?:\/\/[^\)]+)\)/);
    if (imgMatch) {
      return <img src={imgMatch[1]} alt="Shared" className="max-w-[260px] rounded-xl mt-1 border border-white/10 cursor-pointer hover:opacity-90" onClick={() => window.open(imgMatch[1], '_blank')} />;
    }
    // Handle mentions
    const parts = text.split(/(@[a-zA-ZáéíóúñÁÉÍÓÚÑ0-9_ ]+)/g);
    return parts.map((part, i) => {
      if (part.startsWith("@")) return <span key={i} className="text-ndfm-gold font-bold bg-ndfm-gold/10 px-1 rounded">{part}</span>;
      return <span key={i}>{part}</span>;
    });
  };

  // Group messages by date
  const groupedMessages = [];
  let lastDate = "";
  messages.forEach(msg => {
    const date = msg.created_date ? format(new Date(msg.created_date), "yyyy-MM-dd") : "";
    if (date !== lastDate) {
      groupedMessages.push({ type: "date", date });
      lastDate = date;
    }
    groupedMessages.push({ type: "msg", data: msg });
  });

  if (!user) {
    return (
      <div className="bg-ndfm-dark min-h-screen">
        <Nav />
        <div className="py-48 px-6 text-center max-w-[500px] mx-auto">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-ndfm-gold/30 to-ndfm-gold/5 flex items-center justify-center mx-auto mb-6 border border-ndfm-gold/30">
            <MessageCircle size={40} className="text-ndfm-gold" />
          </div>
          <h2 className="font-serif font-black text-white text-[28px] mb-3">Chat Comunitario</h2>
          <p className="font-serif text-white/50 text-[15px] mb-8">Únete a conversaciones en tiempo real con la familia NDFM.</p>
          <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] px-8 py-3.5 rounded-full shadow-gold hover:bg-ndfm-gold-light transition-all">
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
      <div className="hidden lg:block" style={{ height: 'calc(72px + env(safe-area-inset-top))' }} />

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1400px] w-full mx-auto" style={{ height: 'calc(100vh - 72px)', paddingTop: 'env(safe-area-inset-top)' }}>
        
        {/* Sidebar */}
        <div className={`${mobileSidebar ? 'block fixed inset-0 z-50 bg-black/80' : 'hidden'} lg:block lg:relative lg:bg-transparent`} onClick={() => setMobileSidebar(false)}>
          <div className="w-[280px] bg-ndfm-deeper border-r border-white/8 flex flex-col h-full lg:h-auto" onClick={e => e.stopPropagation()}>
            {/* Sidebar Header */}
            <div className="p-5 border-b border-white/8">
              <h2 className="font-serif font-bold text-white text-[18px] flex items-center gap-2 mb-1">
                <MessageCircle size={18} className="text-ndfm-gold" /> Canales
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="font-sans text-[11px] text-white/40">{onlineCount} en línea ahora</span>
              </div>
            </div>
            
            {/* Channel List */}
            <div className="flex-1 p-3 space-y-1 overflow-y-auto">
              {CANALES.map(c => {
                const isActive = activeChannel.id === c.id;
                return (
                  <button key={c.id} onClick={() => { setActiveChannel(c); setMobileSidebar(false); loadMessages(); }}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 ${
                      isActive ? "bg-ndfm-gold/15 border border-ndfm-gold/25" : "hover:bg-white/5 border border-transparent"
                    }`}>
                    <span className="text-[18px]">{c.icon}</span>
                    <div className="flex-1 min-w-0">
                      <span className={`font-sans font-bold text-[13px] block ${isActive ? "text-ndfm-gold" : "text-white/70"}`}>{c.name}</span>
                      <span className="font-sans text-[10px] text-white/30 block truncate">{c.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* User Card */}
            <div className="p-4 border-t border-white/8">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 overflow-hidden shrink-0">
                  {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><User size={14} className="text-ndfm-gold" /></div>}
                </div>
                <div className="min-w-0">
                  <p className="font-sans font-bold text-[12px] text-white truncate">{user.profile_name || user.full_name}</p>
                  <div className="flex items-center gap-1">
                    <Star size={10} className="text-ndfm-gold" />
                    <span className="font-sans text-[10px] text-ndfm-gold">{user.points || 0} pts</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-ndfm-dark overflow-hidden">
          {/* Channel Header */}
          <div className="px-5 py-3.5 border-b border-white/8 bg-ndfm-surface/50 backdrop-blur-md flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileSidebar(true)} className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-white/50">
                <Hash size={18} />
              </button>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${activeChannel.color} flex items-center justify-center text-[18px] shadow-md`}>
                {activeChannel.icon}
              </div>
              <div>
                <h3 className="font-sans font-bold text-white text-[15px]">{activeChannel.name}</h3>
                <p className="font-sans text-[11px] text-white/40">{activeChannel.desc}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 bg-white/5 border border-white/8 px-3 py-1.5 rounded-full">
                <Users size={12} className="text-white/40" />
                <span className="font-sans text-[10px] text-white/40">{messages.length} mensajes</span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div ref={chatContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-1 scrollbar-hide relative">
            {groupedMessages.length === 0 ? (
              <div className="text-center py-20">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${activeChannel.color} flex items-center justify-center text-[32px] mx-auto mb-4 shadow-lg`}>
                  {activeChannel.icon}
                </div>
                <h3 className="font-serif font-bold text-white text-[20px] mb-2">Bienvenido a #{activeChannel.name}</h3>
                <p className="font-sans text-[13px] text-white/40 max-w-[300px] mx-auto">{activeChannel.desc}. Sé el primero en enviar un mensaje.</p>
              </div>
            ) : (
              groupedMessages.map((item, idx) => {
                if (item.type === "date") {
                  const dateLabel = item.date === format(new Date(), "yyyy-MM-dd") ? "Hoy" :
                    item.date === format(new Date(Date.now() - 86400000), "yyyy-MM-dd") ? "Ayer" :
                    format(new Date(item.date), "dd MMM yyyy");
                  return (
                    <div key={`d-${item.date}`} className="flex items-center gap-4 py-3">
                      <div className="flex-1 h-px bg-white/8" />
                      <span className="font-sans text-[10px] font-bold text-white/30 uppercase tracking-wider">{dateLabel}</span>
                      <div className="flex-1 h-px bg-white/8" />
                    </div>
                  );
                }

                const msg = item.data;
                const isMine = msg.user_email === user.email;
                const prevMsg = idx > 0 && groupedMessages[idx - 1].type === "msg" ? groupedMessages[idx - 1].data : null;
                const sameUser = prevMsg?.user_email === msg.user_email;

                const reactionCounts = {};
                (msg.reactions || []).forEach(r => {
                  if (!reactionCounts[r.emoji]) reactionCounts[r.emoji] = { count: 0, me: false };
                  reactionCounts[r.emoji].count++;
                  if (r.user_email === user.email) reactionCounts[r.emoji].me = true;
                });

                return (
                  <div key={msg.id || idx} className={`group flex gap-3 ${isMine ? "flex-row-reverse" : "flex-row"} ${sameUser ? "mt-0.5" : "mt-4"}`}>
                    {/* Avatar - only show if different user than prev */}
                    <div className="w-9 shrink-0">
                      {!sameUser && (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ndfm-gold/30 to-ndfm-gold/5 flex items-center justify-center overflow-hidden border border-ndfm-gold/20">
                          {msg.user_avatar ? <img src={msg.user_avatar} className="w-full h-full object-cover" /> : <User size={14} className="text-ndfm-gold" />}
                        </div>
                      )}
                    </div>
                    
                    <div className={`max-w-[75%] flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                      {/* Name + Time */}
                      {!sameUser && (
                        <div className={`flex items-baseline gap-2 mb-1 px-1 ${isMine ? "flex-row-reverse" : ""}`}>
                          <span className={`font-sans text-[12px] font-bold ${isMine ? "text-ndfm-gold" : "text-white/70"}`}>{msg.user_name}</span>
                          {msg.created_date && <span className="font-sans text-[10px] text-white/25">{format(new Date(msg.created_date), "HH:mm")}</span>}
                        </div>
                      )}
                      
                      {/* Bubble */}
                      <div className={`relative px-4 py-2.5 text-[14px] font-sans leading-relaxed ${
                        isMine 
                          ? "bg-gradient-to-br from-ndfm-gold to-amber-500 text-ndfm-dark rounded-2xl rounded-tr-md shadow-gold/20 shadow-md" 
                          : "bg-white/8 text-white border border-white/8 rounded-2xl rounded-tl-md backdrop-blur-sm"
                      }`}>
                        {renderMessageContent(msg.text)}
                        
                        {/* Delete */}
                        {(isAdmin || isMine) && msg.id && (
                          <button onClick={() => handleDelete(msg.id)} className="absolute -top-2 -right-2 p-1.5 bg-red-500/90 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg scale-0 group-hover:scale-100">
                            <Trash2 size={10} />
                          </button>
                        )}
                      </div>

                      {/* Reactions */}
                      <div className={`flex flex-wrap items-center gap-1 mt-1 ${isMine ? "justify-end" : "justify-start"}`}>
                        {Object.entries(reactionCounts).map(([emoji, data]) => (
                          <button key={emoji} onClick={() => handleReaction(msg, emoji)}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-sans transition-all ${
                              data.me ? "bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/30 scale-105" : "bg-white/5 text-white/50 border border-white/8 hover:bg-white/10"
                            }`}>
                            {emoji} {data.count}
                          </button>
                        ))}
                        
                        {/* Reaction picker - on hover */}
                        <div className="relative inline-block group/picker opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-1 rounded-full text-white/20 hover:text-ndfm-gold hover:bg-white/5">
                            <Smile size={14} />
                          </button>
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover/picker:flex bg-ndfm-deeper border border-white/10 rounded-2xl shadow-2xl p-1.5 gap-0.5 z-10">
                            {EMOJIS.map(e => (
                              <button key={e} onClick={() => handleReaction(msg, e)} className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-lg text-[15px] transition-all hover:scale-110">{e}</button>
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

          {/* Scroll to bottom button */}
          <AnimatePresence>
            {showScrollBtn && (
              <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                onClick={scrollToBottom}
                className="absolute bottom-24 right-6 w-10 h-10 rounded-full bg-ndfm-gold text-ndfm-dark shadow-gold flex items-center justify-center hover:scale-110 transition-transform z-20">
                <ArrowDown size={16} />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Input Area */}
          <div className="p-3 md:p-4 bg-ndfm-surface/50 backdrop-blur-md border-t border-white/8 shrink-0" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
            <form onSubmit={handleSend} className="flex items-end gap-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder={`Mensaje en #${activeChannel.name.toLowerCase()}...`}
                  className="w-full bg-white/5 border border-white/10 text-white font-sans text-[14px] pl-5 pr-20 py-3.5 rounded-2xl focus:outline-none focus:border-ndfm-gold/50 focus:bg-white/8 transition-all placeholder:text-white/25"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-1.5 rounded-lg text-white/30 hover:text-ndfm-gold hover:bg-white/5 transition-colors">
                    <Smile size={18} />
                  </button>
                  <label className="p-1.5 rounded-lg text-white/30 hover:text-ndfm-gold hover:bg-white/5 transition-colors cursor-pointer">
                    {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <Paperclip size={18} />}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                  </label>
                </div>
              </div>
              <button type="submit" disabled={!inputText.trim()}
                className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ndfm-gold to-amber-500 text-ndfm-dark flex items-center justify-center shadow-gold hover:brightness-110 transition-all disabled:opacity-30 disabled:shadow-none shrink-0">
                <Send size={18} className="ml-0.5" />
              </button>
            </form>

            {/* Emoji Picker */}
            <AnimatePresence>
              {showEmojiPicker && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                  className="mt-2 bg-ndfm-deeper border border-white/10 rounded-2xl p-3 flex flex-wrap gap-1">
                  {["😊", "😂", "❤️", "🙏", "🔥", "🙌", "👍", "👏", "💪", "🎉", "✨", "💯", "🤗", "😇", "🥳", "❤️‍🔥"].map(e => (
                    <button key={e} onClick={() => { setInputText(t => t + e); setShowEmojiPicker(false); }}
                      className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 text-[20px] transition-all hover:scale-110">{e}</button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}