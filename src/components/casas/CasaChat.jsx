import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Send } from "lucide-react";
import { toast } from "sonner";

export default function CasaChat({ casa, user }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    base44.entities.CasaChatMsg.filter({ casa_id: casa.id }, "-created_date", 100).then(data => {
      setMessages(data.reverse());
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    const unsub = base44.entities.CasaChatMsg.subscribe((event) => {
      if (event.data?.casa_id === casa.id && event.type === "create") {
        setMessages(prev => [...prev, event.data]);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    });
    return unsub;
  }, [casa.id]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const draft = text.trim();
    setSending(true);
    try {
      await base44.entities.CasaChatMsg.create({
        casa_id: casa.id,
        user_email: user.email,
        user_name: user.full_name || "Líder",
        text: draft,
      });
      setText("");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo enviar el mensaje. Intenta de nuevo.");
    }
    setSending(false);
  };

  return (
    <div className="bg-ndfm-surface border border-white/10 rounded-2xl overflow-hidden" style={{ height: "calc(100vh - 250px)", minHeight: "400px" }}>
      <div className="flex flex-col h-full">
        <div className="p-3 border-b border-white/10 bg-black/20">
          <h3 className="font-serif font-bold text-white text-[15px]">Chat del Grupo — {casa.name}</h3>
          <p className="font-sans text-[10px] text-white/30">Solo miembros y líderes de esta casa pueden ver los mensajes.</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && <p className="text-center text-white/20 font-sans text-[13px] py-12">Sé el primero en enviar un mensaje.</p>}
          {messages.map(m => {
            const isMe = m.user_email === user.email;
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                {!isMe && <span className="font-sans text-[9px] text-white/25 mb-1 px-1">{m.user_name}</span>}
                <div className={`px-4 py-2.5 rounded-2xl max-w-[80%] font-sans text-[13px] leading-relaxed ${isMe ? "bg-ndfm-gold text-ndfm-dark rounded-br-sm" : "bg-white/8 text-white/90 rounded-bl-sm border border-white/5"}`}>
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <div className="p-3 border-t border-white/10 bg-black/20">
          <div className="flex gap-2">
            <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Escribe un mensaje..." className="flex-1 px-4 py-2.5 bg-ndfm-dark border border-white/10 rounded-full text-white font-sans text-[13px] focus:border-ndfm-gold outline-none" />
            <button onClick={handleSend} disabled={!text.trim() || sending} className="w-10 h-10 rounded-full bg-ndfm-gold flex items-center justify-center text-ndfm-dark disabled:opacity-40 shrink-0">
              <Send size={14} className="ml-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}