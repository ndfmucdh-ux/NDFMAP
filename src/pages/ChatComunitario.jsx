import React, { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Send, Hash, MessageCircle, Smile, User, Trash2, Paperclip, Users, Star, ArrowDown } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

const CANALES = [
  { id: "General", name: "General", desc: "Chat abierto para toda la comunidad", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&q=80", color: "from-amber-500 to-orange-600" },
  { id: "Oracion", name: "Oración", desc: "Comparte y únete en oración", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=200&q=80", color: "from-purple-500 to-violet-600" },
  { id: "Discipulado", name: "Discipulado", desc: "Estudios bíblicos y crecimiento", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=200&q=80", color: "from-sky-500 to-blue-600" },
  { id: "Eventos", name: "Eventos", desc: "Coordinación de próximos eventos", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&q=80", color: "from-emerald-500 to-teal-600" },
  { id: "Jovenes", name: "Jóvenes", desc: "YouthVerse community", image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=200&q=80", color: "from-pink-500 to-rose-600" },
  { id: "Testimonios", name: "Testimonios", desc: "Comparte lo que Dios hizo", image: "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=200&q=80", color: "from-yellow-500 to-amber-600" },
];

const EMOJIS = ["😊", "😂", "❤️", "🙏", "🔥", "🙌", "👍", "👏", "💪", "🎉", "✨", "💯", "🤗", "😇", "🥳", "❤️‍🔥"];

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

  useEffect(() => { scrollToBottom(); }, [messages.length]);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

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
      canal: activeChannel.id, user_email: user.email,
      user_name: user.profile_name || user.full_name,
      user_avatar: user.avatar_url || "", text, reactions: []
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.MensajeChat.create({
      canal: activeChannel.id, user_email: user.email,
      user_name: user.profile_name || user.full_name,
      user_avatar: user.avatar_url || "",
      text: `📷 [Imagen](${file_url})`, reactions: []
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
    const imgMatch = text.match(/📷 \[Imagen\]\((https?:\/\/[^\)]+)\)/);
    if (imgMatch) return <img src={imgMatch[1]} alt="Shared" className="max-w-[260px] rounded-xl mt-1 border border-white/10 cursor-pointer hover:opacity-90" onClick={() => window.open(imgMatch[1], '_blank')} />;
    const parts = text.split(/(@[a-zA-ZáéíóúñÁÉÍÓÚÑ0-9_ ]+)/g);
    return parts.map((part, i) => part.startsWith("@") ? <span key={i} className="text-ndfm-gold font-bold bg-ndfm-gold/10 px-1 rounded">{part}</span> : <span key={i}>{part}</span>);
  };

  const groupedMessages = [];
  let lastDate = "";
  messages.forEach(msg => {
    const date = msg.created_date ? format(new Date(msg.created_date), "yyyy-MM-dd") : "";
    if (date !== lastDate) { groupedMessages.push({ type: "date", date }); lastDate = date; }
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
    <div className="bg-ndfm-dark min-h-screen flex flex-col" style={{ height: '100dvh', maxHeight: '100dvh' }}>
      {/* Nav for all */}
      <div className="hidden lg:block">
        <Nav />
        <div className="relative bg-ndfm-deeper py-16 pt-28 lg:py-20 lg:pt-32 px-6 text-center overflow-hidden">
          <div className="relative z-10 max-w-[680px] mx-auto mb-4"><BackButton fallback="/comunidad" /></div>
          <EditableHeader 
            pageId="chat-comunitario"
            icon={MessageCircle}
            defaultTag="CONVERSACIONES EN VIVO"
            defaultTitle="Chat Comunitario"
            defaultSubtitle="Conecta en tiempo real con la familia NDFM."
            defaultImage="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
          />
        </div>
        <div className="relative z-10 max-w-[700px] mx-auto mt-6">
          <MinistryDailyQuest
            ministryId="chat"
            questTitle="Conecta Hoy"
            questDescription="Envía un mensaje de ánimo en algún canal del chat"
            xpReward={15}
          />
        </div>
      </div>

      {/* Mobile header */}
      <div className="lg:hidden bg-ndfm-deeper/95 backdrop-blur-xl border-b border-white/6 px-4 pt-3 pb-2.5" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ndfm-gold/30 to-ndfm-gold/5 flex items-center justify-center border border-ndfm-gold/30 shrink-0">
            <MessageCircle size={18} className="text-ndfm-gold" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-serif font-bold text-white text-[18px] leading-tight">Chat Comunitario</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="font-sans text-[10px] text-white/35">{onlineCount} en línea</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1400px] w-full mx-auto border-t border-white/5 overflow-hidden" style={{ minHeight: 0 }}>
        
        {/* Sidebar */}
        <div className={`${mobileSidebar ? 'block fixed inset-0 z-50 bg-black/80' : 'hidden'} lg:block lg:relative lg:bg-transparent`} onClick={() => setMobileSidebar(false)}>
          <div className="w-[280px] bg-ndfm-deeper/95 backdrop-blur-xl border-r border-white/6 flex flex-col h-full lg:h-auto" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-white/6">
              <h2 className="font-serif font-bold text-white text-[17px] flex items-center gap-2 mb-1">
                <MessageCircle size={16} className="text-ndfm-gold" /> Canales
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="font-sans text-[11px] text-white/35">{onlineCount} en línea</span>
              </div>
            </div>
            <div className="flex-1 p-3 space-y-0.5 overflow-y-auto">
              {CANALES.map(c => {
                const isActive = activeChannel.id === c.id;
                return (
                  <button key={c.id} onClick={() => { setActiveChannel(c); setMobileSidebar(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-2xl transition-all duration-200 flex items-center gap-3 ${
                      isActive ? "bg-ndfm-gold/12 border border-ndfm-gold/20 shadow-sm" : "hover:bg-white/4 border border-transparent"
                    }`}>
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/10">
                      <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`font-sans font-semibold text-[13px] block ${isActive ? "text-ndfm-gold" : "text-white/65"}`}>{c.name}</span>
                      <span className="font-sans text-[10px] text-white/25 block truncate">{c.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="p-4 border-t border-white/6">
              <div className="flex items-center gap-3 bg-white/3 rounded-2xl p-3">
                <div className="w-9 h-9 rounded-full bg-ndfm-gold/15 border border-ndfm-gold/25 overflow-hidden shrink-0">
                  {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><User size={14} className="text-ndfm-gold" /></div>}
                </div>
                <div className="min-w-0">
                  <p className="font-sans font-semibold text-[12px] text-white/80 truncate">{user.profile_name || user.full_name}</p>
                  <div className="flex items-center gap-1"><Star size={9} className="text-ndfm-gold" /><span className="font-sans text-[10px] text-ndfm-gold/70">{user.points || 0} pts</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-ndfm-dark overflow-hidden relative" style={{ minHeight: 0 }}>
          {/* Channel Header */}
          <div className="px-4 lg:px-5 py-2.5 lg:py-3 border-b border-white/6 bg-ndfm-deeper/60 backdrop-blur-xl flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileSidebar(true)} className="lg:hidden p-2 rounded-xl hover:bg-white/5 text-white/40 transition-colors">
                <Hash size={18} />
              </button>
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/10 shadow-md shrink-0" key={activeChannel.id}>
                <img src={activeChannel.image} alt={activeChannel.name} className="w-full h-full object-cover" loading="eager" />
              </div>
              <div>
                <h3 className="font-sans font-semibold text-white/90 text-[14px]">{activeChannel.name}</h3>
                <p className="font-sans text-[10px] text-white/30">{activeChannel.desc}</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 bg-white/4 border border-white/6 px-3 py-1.5 rounded-full">
              <Users size={11} className="text-white/30" />
              <span className="font-sans text-[10px] text-white/30">{messages.length} mensajes</span>
            </div>
          </div>

          {/* Messages */}
          <div ref={chatContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-3 lg:p-6 space-y-1 relative" style={{ minHeight: 0, WebkitOverflowScrolling: 'touch' }}>
            {groupedMessages.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4 shadow-lg border border-white/10">
                  <img src={activeChannel.image} alt={activeChannel.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-serif font-bold text-white/80 text-[18px] mb-2">Bienvenido a #{activeChannel.name}</h3>
                <p className="font-sans text-[13px] text-white/30 max-w-[300px] mx-auto">{activeChannel.desc}. Sé el primero en enviar un mensaje.</p>
              </div>
            ) : (
              groupedMessages.map((item, idx) => {
                if (item.type === "date") {
                  const dateLabel = item.date === format(new Date(), "yyyy-MM-dd") ? "Hoy" : item.date === format(new Date(Date.now() - 86400000), "yyyy-MM-dd") ? "Ayer" : format(new Date(item.date), "dd MMM yyyy");
                  return (
                    <div key={`d-${item.date}`} className="flex items-center gap-4 py-3">
                      <div className="flex-1 h-px bg-white/6" /><span className="font-sans text-[10px] font-medium text-white/20 uppercase tracking-wider">{dateLabel}</span><div className="flex-1 h-px bg-white/6" />
                    </div>
                  );
                }
                const msg = item.data;
                const isMine = msg.user_email === user.email;
                const prevMsg = idx > 0 && groupedMessages[idx - 1].type === "msg" ? groupedMessages[idx - 1].data : null;
                const sameUser = prevMsg?.user_email === msg.user_email;
                const reactionCounts = {};
                (msg.reactions || []).forEach(r => { if (!reactionCounts[r.emoji]) reactionCounts[r.emoji] = { count: 0, me: false }; reactionCounts[r.emoji].count++; if (r.user_email === user.email) reactionCounts[r.emoji].me = true; });

                return (
                  <div key={msg.id || idx} className={`group flex gap-2.5 ${isMine ? "flex-row-reverse" : "flex-row"} ${sameUser ? "mt-0.5" : "mt-3"}`}>
                    <div className="w-8 shrink-0">
                      {!sameUser && (
                        <div className="w-8 h-8 rounded-full bg-white/8 flex items-center justify-center overflow-hidden border border-white/10">
                          {msg.user_avatar ? <img src={msg.user_avatar} className="w-full h-full object-cover" /> : <User size={12} className="text-white/40" />}
                        </div>
                      )}
                    </div>
                    <div className={`max-w-[75%] flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                      {!sameUser && (
                        <div className={`flex items-baseline gap-2 mb-0.5 px-1 ${isMine ? "flex-row-reverse" : ""}`}>
                          <span className={`font-sans text-[11px] font-semibold ${isMine ? "text-ndfm-gold/80" : "text-white/55"}`}>{msg.user_name}</span>
                          {msg.created_date && <span className="font-sans text-[10px] text-white/20">{format(new Date(msg.created_date), "HH:mm")}</span>}
                        </div>
                      )}
                      <div className={`relative px-4 py-2.5 text-[14px] font-sans leading-relaxed ${
                        isMine 
                          ? "bg-ndfm-gold/90 text-ndfm-dark rounded-[1.25rem] rounded-tr-md shadow-sm" 
                          : "bg-white/[0.06] text-white/85 border border-white/[0.06] rounded-[1.25rem] rounded-tl-md backdrop-blur-sm"
                      }`}>
                        {renderMessageContent(msg.text)}
                        {(isAdmin || isMine) && msg.id && (
                          <button onClick={() => handleDelete(msg.id)} className="absolute -top-1.5 -right-1.5 p-1 bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg scale-75 group-hover:scale-100">
                            <Trash2 size={9} />
                          </button>
                        )}
                      </div>
                      {Object.keys(reactionCounts).length > 0 && (
                        <div className={`flex flex-wrap items-center gap-1 mt-0.5 ${isMine ? "justify-end" : "justify-start"}`}>
                          {Object.entries(reactionCounts).map(([emoji, data]) => (
                            <button key={emoji} onClick={() => handleReaction(msg, emoji)}
                              className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-sans transition-all ${
                                data.me ? "bg-ndfm-gold/15 text-ndfm-gold border border-ndfm-gold/25" : "bg-white/4 text-white/40 border border-white/6 hover:bg-white/8"
                              }`}>{emoji} {data.count}</button>
                          ))}
                        </div>
                      )}
                      <div className="relative inline-block group/picker opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-0.5 rounded-full text-white/15 hover:text-ndfm-gold hover:bg-white/5"><Smile size={12} /></button>
                        <div className="absolute bottom-full left-0 mb-1.5 hidden group-hover/picker:flex bg-ndfm-deeper border border-white/8 rounded-xl shadow-2xl p-1 gap-0.5 z-10">
                          {["👍","❤️","🙏","🔥","🙌","😂","🎉","💪"].map(e => (
                            <button key={e} onClick={() => handleReaction(msg, e)} className="w-7 h-7 flex items-center justify-center hover:bg-white/8 rounded-lg text-[14px] hover:scale-110 transition-all">{e}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Scroll to bottom */}
          <AnimatePresence>
            {showScrollBtn && (
              <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                onClick={scrollToBottom} className="absolute bottom-24 right-6 w-9 h-9 rounded-full bg-ndfm-gold/90 text-ndfm-dark shadow-gold flex items-center justify-center hover:scale-110 transition-transform z-20">
                <ArrowDown size={14} />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Refined Input Area */}
          <div className="p-2.5 lg:p-4 bg-ndfm-deeper/80 backdrop-blur-xl border-t border-white/6 shrink-0" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 56px)' }}>
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <div className="flex-1 relative">
                <input type="text" value={inputText} onChange={e => setInputText(e.target.value)}
                  placeholder={`Mensaje en #${activeChannel.name.toLowerCase()}...`}
                  className="w-full bg-white/5 border border-white/8 text-white font-sans text-[14px] pl-4 pr-16 py-2.5 lg:py-3 rounded-2xl focus:outline-none focus:border-ndfm-gold/40 focus:bg-white/6 transition-all placeholder:text-white/20" />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                  <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-1.5 rounded-lg text-white/25 hover:text-ndfm-gold hover:bg-white/5 transition-colors"><Smile size={17} /></button>
                  <label className="p-1.5 rounded-lg text-white/25 hover:text-ndfm-gold hover:bg-white/5 transition-colors cursor-pointer">
                    {uploading ? <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" /> : <Paperclip size={17} />}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                  </label>
                </div>
              </div>
              <button type="submit" disabled={!inputText.trim()}
                className="w-10 h-10 rounded-2xl bg-ndfm-gold/90 text-ndfm-dark flex items-center justify-center shadow-sm hover:bg-ndfm-gold transition-all disabled:opacity-25 disabled:shadow-none shrink-0">
                <Send size={15} className="ml-0.5" />
              </button>
            </form>
            <AnimatePresence>
              {showEmojiPicker && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                  className="mt-2 bg-ndfm-deeper border border-white/8 rounded-2xl p-2.5 flex flex-wrap gap-0.5">
                  {EMOJIS.map(e => (
                    <button key={e} onClick={() => { setInputText(t => t + e); setShowEmojiPicker(false); }}
                      className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/8 text-[18px] hover:scale-110 transition-all">{e}</button>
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

// Note: No Footer on chat page — it's a full-screen messaging layout