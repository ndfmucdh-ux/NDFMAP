import React, { useState, useEffect, useRef } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BackButton from "../components/BackButton";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import { Send, MessageCircle, Smile, User, Trash2, Paperclip, Search, Pin, ArrowDown, X } from "lucide-react";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";

const CANALES = [
  { id: "General", name: "NDFM General", desc: "Chat abierto para toda la comunidad", image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg", pinned: true },
  { id: "Jovenes", name: "Jóvenes NDFM", desc: "YouthVerse community", image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=200&q=80" },
  { id: "Oracion", name: "Grupo de Oración", desc: "Comparte y únete en oración", image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=200&q=80" },
  { id: "Discipulado", name: "Discipulado 2025", desc: "Estudios bíblicos y crecimiento", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=200&q=80" },
  { id: "Mujeres", name: "Mujeres en Fe", desc: "Hijas del Rey community", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=200&q=80" },
  { id: "Eventos", name: "Eventos", desc: "Coordinación de próximos eventos", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&q=80" },
  { id: "Testimonios", name: "Testimonios", desc: "Comparte lo que el Padre hizo", image: "https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=200&q=80" },
];

const EMOJIS = ["😊","😂","❤️","🙏","🔥","🙌","👍","👏","💪","🎉","✨","💯","🤗","😇","🥳","❤️‍🔥"];

/* Simulated online users for social proof */
const ONLINE_USERS = [
  { name: "Miguel", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=60" },
  { name: "Ana", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=60" },
  { name: "Carlos", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=60" },
  { name: "Luz", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=60" },
  { name: "David", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=60" },
  { name: "Sofía", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=60" },
];

export default function ChatComunitario() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [activeChannel, setActiveChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  /* Load messages for active channel */
  const loadMessages = async () => {
    if (!activeChannel) return;
    const data = await base44.entities.MensajeChat.filter({ canal: activeChannel.id }, "created_date", 100);
    setMessages(data);
  };

  useEffect(() => {
    if (!activeChannel) return;
    loadMessages();
    const unsub = base44.entities.MensajeChat.subscribe((event) => {
      if (event.type === "create" && event.data?.canal === activeChannel.id) {
        setMessages(prev => [...prev, event.data]);
      } else if (event.type === "delete") {
        setMessages(prev => prev.filter(m => m.id !== event.id));
      } else if (event.type === "update") {
        setMessages(prev => prev.map(m => m.id === event.id ? event.data : m));
      }
    });
    return unsub;
  }, [activeChannel?.id]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !user || !activeChannel) return;
    const text = inputText;
    setInputText("");
    setShowEmojiPicker(false);
    try {
      await base44.entities.MensajeChat.create({
        canal: activeChannel.id, user_email: user.email,
        user_name: user.profile_name || user.full_name,
        user_avatar: user.avatar_url || "", text, reactions: []
      });
    } catch (err) {
      console.error(err);
      setInputText(text); // restore so the message isn't lost
      toast.error("No se pudo enviar el mensaje. Intenta de nuevo.");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.MensajeChat.create({
        canal: activeChannel.id, user_email: user.email,
        user_name: user.profile_name || user.full_name,
        user_avatar: user.avatar_url || "",
        text: `📷 [Imagen](${file_url})`, reactions: []
      });
    } catch (err) {
      console.error(err);
      toast.error("No se pudo enviar la imagen. Intenta de nuevo.");
    }
    setUploading(false);
    if (e.target) e.target.value = '';
  };

  const handleReaction = async (msg, emoji) => {
    if (!user) return;
    let currentReactions = [...(msg.reactions || [])];
    const idx = currentReactions.findIndex(r => r.emoji === emoji && r.user_email === user.email);
    if (idx >= 0) currentReactions.splice(idx, 1);
    else currentReactions.push({ emoji, user_email: user.email });
    setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, reactions: currentReactions } : m));
    try {
      await base44.entities.MensajeChat.update(msg.id, { reactions: currentReactions });
    } catch (err) {
      console.error(err);
      loadMessages(); // revert optimistic update from server truth
      toast.error("No se pudo registrar la reacción.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este mensaje?")) return;
    try {
      await base44.entities.MensajeChat.delete(id);
      setMessages(prev => prev.filter(m => m.id !== id));
    } catch (err) {
      console.error(err);
      toast.error("No se pudo eliminar el mensaje.");
    }
  };

  const renderMessageContent = (text) => {
    const imgMatch = text.match(/📷 \[Imagen\]\((https?:\/\/[^\)]+)\)/);
    if (imgMatch) return <img src={imgMatch[1]} alt="Shared" className="max-w-[260px] rounded-xl mt-1 border border-white/10 cursor-pointer hover:opacity-90" onClick={() => window.open(imgMatch[1], "_blank")} />;
    const parts = text.split(/(@[a-zA-ZáéíóúñÁÉÍÓÚÑ0-9_ ]+)/g);
    return parts.map((part, i) => part.startsWith("@") ? <span key={i} className="text-ndfm-gold font-bold bg-ndfm-gold/10 px-1 rounded">{part}</span> : <span key={i}>{part}</span>);
  };

  /* Group messages by date */
  const groupedMessages = [];
  let lastDate = "";
  messages.forEach(msg => {
    const date = msg.created_date ? format(new Date(msg.created_date), "yyyy-MM-dd") : "";
    if (date !== lastDate) { groupedMessages.push({ type: "date", date }); lastDate = date; }
    groupedMessages.push({ type: "msg", data: msg });
  });

  /* Not logged in */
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

  /* ══ If no channel selected, show Groups Lobby ══ */
  if (!activeChannel) {
    const filteredChannels = CANALES.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const pinned = filteredChannels.filter(c => c.pinned);
    const groups = filteredChannels.filter(c => !c.pinned);

    return (
      <div className="bg-ndfm-dark min-h-screen flex flex-col" style={{ minHeight: "100dvh" }}>
        <div className="hidden lg:block"><Nav /></div>

        {/* Header */}
        <div className="bg-ndfm-deeper/95 backdrop-blur-xl border-b border-white/6 px-5 pt-3 pb-4 shrink-0" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img
                src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
                alt="NDFM" className="w-9 h-9 rounded-lg object-cover"
              />
              <div>
                <p className="font-sans text-[8px] font-bold tracking-[3px] text-ndfm-gold/60 uppercase">Comunidad</p>
                <p className="font-sans text-[11px] text-white/40">Michigan</p>
              </div>
            </div>
            <BackButton fallback="/comunidad" label="Cerrar" />
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar grupos..."
              className="w-full bg-white/[0.06] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 font-sans text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-ndfm-gold/30 transition-colors"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-24" style={{ WebkitOverflowScrolling: "touch" }}>
          {/* Online Users */}
          <div className="px-5 pt-5 pb-2">
            <p className="font-sans text-[10px] font-bold tracking-[2.5px] text-ndfm-gold/60 uppercase mb-3">En Línea</p>
            <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
              {ONLINE_USERS.map(u => (
                <div key={u.name} className="flex flex-col items-center gap-1.5 shrink-0">
                  <div className="relative">
                    <img src={u.avatar} alt={u.name} className="w-12 h-12 rounded-full object-cover border-2 border-white/10" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-ndfm-dark" />
                  </div>
                  <span className="font-sans text-[10px] text-white/50">{u.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pinned */}
          {pinned.length > 0 && (
            <div className="px-5 pt-3">
              <p className="font-sans text-[10px] font-bold tracking-[2.5px] text-ndfm-gold/60 uppercase mb-2">Fijados</p>
              <div className="space-y-1.5">
                {pinned.map(c => (
                  <ChannelRow key={c.id} channel={c} onSelect={setActiveChannel} />
                ))}
              </div>
            </div>
          )}

          {/* Groups */}
          <div className="px-5 pt-4">
            <p className="font-sans text-[10px] font-bold tracking-[2.5px] text-ndfm-gold/60 uppercase mb-2">Grupos</p>
            <div className="space-y-1.5">
              {groups.map(c => (
                <ChannelRow key={c.id} channel={c} onSelect={setActiveChannel} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ══ Active Chat View ══ */
  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col" style={{ height: "100dvh", maxHeight: "100dvh" }}>
      <div className="hidden lg:block"><Nav /></div>

      {/* Channel Header */}
      <div className="px-4 py-2.5 border-b border-white/6 bg-ndfm-deeper/95 backdrop-blur-xl flex items-center gap-3 shrink-0" style={{ paddingTop: "calc(env(safe-area-inset-top) + 10px)" }}>
        <button onClick={() => setActiveChannel(null)} className="p-2 -ml-1 rounded-xl text-white/50 hover:text-ndfm-gold hover:bg-white/5 transition-colors">
          <X size={18} />
        </button>
        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/15 shrink-0">
          <img src={activeChannel.image} alt={activeChannel.name} className="w-full h-full object-cover" loading="eager" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-sans font-bold text-white text-[15px] truncate">{activeChannel.name}</h3>
          <p className="font-sans text-[10px] text-white/30">{activeChannel.desc}</p>
        </div>
        {activeChannel.pinned && <Pin size={13} className="text-ndfm-gold/50 shrink-0" />}
      </div>

      {/* Messages */}
      <div ref={chatContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-3 lg:p-6 space-y-1 relative" style={{ minHeight: 0, WebkitOverflowScrolling: "touch" }}>
        {groupedMessages.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4 shadow-lg border border-white/10">
              <img src={activeChannel.image} alt={activeChannel.name} className="w-full h-full object-cover" />
            </div>
            <h3 className="font-serif font-bold text-white/80 text-[18px] mb-2">Bienvenido a {activeChannel.name}</h3>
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
            onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="absolute bottom-24 right-6 w-9 h-9 rounded-full bg-ndfm-gold/90 text-ndfm-dark shadow-gold flex items-center justify-center hover:scale-110 transition-transform z-20">
            <ArrowDown size={14} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="p-2.5 lg:p-4 bg-ndfm-deeper/80 backdrop-blur-xl border-t border-white/6 shrink-0" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 56px)" }}>
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input type="text" value={inputText} onChange={e => setInputText(e.target.value)}
              placeholder={`Mensaje en ${activeChannel.name}...`}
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
  );
}

/* ── Channel Row for Lobby ── */
function ChannelRow({ channel, onSelect }) {
  // Simulated last message and unread count
  const mockData = {
    "General": { last: "¡Nos vemos el domingo! 🙌", time: "Ahora", unread: 5 },
    "Jovenes": { last: "El retiro es el viernes a las 8am", time: "2 min", unread: 12 },
    "Mujeres": { last: "Gracias por la reunión de hoy 💛", time: "1 hr", unread: 3 },
    "Oracion": { last: "Orando por la familia Mendez 🙏", time: "3 hrs", unread: 0 },
    "Discipulado": { last: "Clase de mañana cancelada", time: "Ayer", unread: 0 },
    "Eventos": { last: "Confirmado el evento del sábado", time: "Ayer", unread: 0 },
    "Testimonios": { last: "El Padre es fiel siempre ❤️", time: "2 días", unread: 0 },
  };
  const info = mockData[channel.id] || { last: channel.desc, time: "", unread: 0 };

  return (
    <button
      onClick={() => onSelect(channel)}
      className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl hover:bg-white/[0.04] active:bg-white/[0.06] transition-colors text-left"
    >
      <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10">
        <img src={channel.image} alt={channel.name} className="w-full h-full object-cover" loading="lazy" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-sans font-bold text-white text-[14px] truncate">{channel.name}</span>
          {info.time && <span className="font-sans text-[10px] text-white/30 shrink-0">{info.time}</span>}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <span className="font-sans text-[12px] text-white/40 truncate">{info.last}</span>
          {info.unread > 0 && (
            <span className="shrink-0 min-w-[20px] h-5 rounded-full bg-ndfm-gold text-ndfm-dark font-sans text-[10px] font-bold flex items-center justify-center px-1.5">
              {info.unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}