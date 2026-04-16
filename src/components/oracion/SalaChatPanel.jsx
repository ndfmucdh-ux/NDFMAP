import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Send, Heart, BookOpen, Lock, ArrowLeft, Users, X } from "lucide-react";

export default function SalaChatPanel({ sala, user, isAdmin, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [msgType, setMsgType] = useState("message");
  const [isPrivate, setIsPrivate] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const isLeader = isAdmin || sala.leader_email === user?.email;

  // Load messages + subscribe
  useEffect(() => {
    base44.entities.MensajeOracion.filter({ sala_id: sala.id }, "-created_date", 80).then(data => {
      setMessages(data.reverse());
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    const unsub = base44.entities.MensajeOracion.subscribe((event) => {
      if (event.data?.sala_id === sala.id) {
        if (event.type === "create") {
          setMessages(prev => [...prev, event.data]);
          setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        }
      }
    });
    return unsub;
  }, [sala.id]);

  // Join presence (with avatar)
  useEffect(() => {
    if (!user) return;
    const currentUsers = sala.active_users || [];
    if (!currentUsers.find(u => u.email === user.email)) {
      base44.entities.SalaOracion.update(sala.id, {
        active_users: [...currentUsers, { email: user.email, name: user.full_name || "Intercesor", avatar: user.avatar_url || "", joined_at: new Date().toISOString() }]
      });
    }
    return () => {
      // Leave presence on unmount
      base44.entities.SalaOracion.update(sala.id, {
        active_users: (sala.active_users || []).filter(u => u.email !== user.email)
      });
    };
  }, [sala.id, user?.email]);

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true);
    await base44.entities.MensajeOracion.create({
      sala_id: sala.id,
      user_email: user.email,
      user_name: user.full_name || "Intercesor",
      text: text.trim(),
      type: msgType,
      is_private: isPrivate,
    });
    setText("");
    setMsgType("message");
    setIsPrivate(false);
    setSending(false);
  };

  const activeUsers = sala.active_users || [];

  const TYPE_STYLES = {
    message: "",
    prayer_request: "border-l-4 border-ndfm-gold bg-ndfm-gold/5",
    scripture: "border-l-4 border-blue-400 bg-blue-500/5 italic",
    praise: "border-l-4 border-green-400 bg-green-500/5",
  };
  const TYPE_LABELS = {
    prayer_request: "🙏 Petición",
    scripture: "📖 Escritura",
    praise: "🎉 Alabanza",
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="shrink-0 p-4 border-b border-white/10 bg-black/20 flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 text-white/50 lg:hidden">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif font-bold text-white text-[16px] truncate">{sala.name}</h3>
          <p className="font-sans text-[10px] text-white/40">{sala.category}</p>
        </div>
        {/* Presence dots */}
        <div className="flex items-center gap-1.5">
          {activeUsers.length > 0 && (
            <div className="flex items-center gap-1 bg-green-500/15 border border-green-500/30 text-green-400 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              {activeUsers.length} orando
            </div>
          )}
        </div>
      </div>

      {/* Active users strip with avatars */}
      {activeUsers.length > 0 && (
        <div className="shrink-0 px-4 py-2.5 border-b border-white/5 bg-black/10 flex items-center gap-2 overflow-x-auto">
          <Users size={12} className="text-white/30 shrink-0" />
          {activeUsers.map(u => (
            <div key={u.email} className="shrink-0 flex items-center gap-1.5 bg-white/5 border border-white/10 pl-0.5 pr-2.5 py-0.5 rounded-full">
              {u.avatar ? (
                <img src={u.avatar} alt="" className="w-5 h-5 rounded-full object-cover border border-green-400/50" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-ndfm-gold/20 flex items-center justify-center border border-ndfm-gold/30">
                  <span className="font-sans text-[7px] font-bold text-ndfm-gold">{u.name?.charAt(0)}</span>
                </div>
              )}
              <span className="font-sans text-[9px] text-white/50 font-medium">{u.name?.split(' ')[0]}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0" />
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12 opacity-40">
            <Heart size={36} className="text-ndfm-gold mx-auto mb-3" />
            <p className="font-serif text-white text-[16px]">Sala de oración abierta</p>
            <p className="font-sans text-[12px] text-white/50 mt-1">Sé el primero en compartir una petición o palabra de ánimo.</p>
          </div>
        )}
        {messages.map(m => {
          // Hide private messages from non-leaders
          if (m.is_private && !isLeader && m.user_email !== user?.email) return null;
          const isMe = m.user_email === user?.email;
          return (
            <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <span className="font-sans text-[9px] text-white/25 mb-1 px-1 flex items-center gap-1.5">
                {!isMe && m.user_name}
                {m.is_private && <Lock size={8} className="text-red-400" />}
                {TYPE_LABELS[m.type] && <span className="text-ndfm-gold">{TYPE_LABELS[m.type]}</span>}
              </span>
              <div className={`px-4 py-3 rounded-2xl max-w-[85%] font-serif text-[14px] leading-relaxed ${TYPE_STYLES[m.type] || ""} ${isMe ? "bg-ndfm-gold text-ndfm-dark rounded-br-sm" : "bg-white/8 text-white/90 rounded-bl-sm border border-white/5"} ${m.is_private ? "ring-1 ring-red-400/30" : ""}`}>
                {m.text}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Message type selector + input */}
      <div className="shrink-0 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-1 px-3 pt-2 pb-1 overflow-x-auto">
          {[
            { key: "message", label: "Mensaje", icon: null },
            { key: "prayer_request", label: "🙏 Petición", icon: null },
            { key: "scripture", label: "📖 Escritura", icon: null },
            { key: "praise", label: "🎉 Alabanza", icon: null },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setMsgType(t.key)}
              className={`shrink-0 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors ${msgType === t.key ? "bg-ndfm-gold/20 text-ndfm-gold border border-ndfm-gold/40" : "bg-white/5 text-white/40 border border-transparent hover:text-white/60"}`}
            >
              {t.label}
            </button>
          ))}
          {isLeader && (
            <button
              onClick={() => setIsPrivate(!isPrivate)}
              className={`shrink-0 font-sans text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ml-auto transition-colors ${isPrivate ? "bg-red-500/20 text-red-400 border border-red-500/40" : "bg-white/5 text-white/30 border border-transparent hover:text-white/50"}`}
            >
              <Lock size={9} /> {isPrivate ? "Privado" : "Público"}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 p-3 pt-1">
          <div className="flex-1 flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-full p-1.5 pl-4 focus-within:border-ndfm-gold transition-colors">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder={isPrivate ? "Petición privada (solo líderes verán esto)..." : "Comparte tu oración, versículo o petición..."}
              className="flex-1 bg-transparent text-[13px] font-serif text-white focus:outline-none placeholder:text-white/25"
            />
            <button
              onClick={handleSend}
              disabled={!text.trim() || sending}
              className="w-9 h-9 rounded-full bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-40 shrink-0 transition-colors"
            >
              <Send size={14} className="ml-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}