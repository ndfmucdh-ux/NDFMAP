import { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Send, Bot, User, X, Loader2, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";

export default function NdfmAiChat({ onClose }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { role: "assistant", content: "¡Shalom! Soy el asistente de Nación de Fe Michigan. ¿En qué puedo ayudarte hoy? Puedo responder sobre horarios, ministerios, enseñanzas y más." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const newMsgs = [...messages, { role: "user", content: text }];
    setMessages(newMsgs);
    setLoading(true);

    const history = newMsgs.slice(-8).map(m => ({ role: m.role, content: m.content }));
    const res = await base44.functions.invoke("ndfmFaqChat", { message: text, history });
    const data = res.data;

    setMessages(prev => [...prev, {
      role: "assistant",
      content: data.reply || "Lo siento, no pude procesar tu consulta.",
      links: data.suggested_links || []
    }]);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-[480px] h-full sm:h-[85vh] sm:max-h-[700px] bg-ndfm-surface border border-ndfm-gold/20 sm:rounded-3xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/8 shrink-0">
          <div className="w-9 h-9 rounded-full bg-ndfm-gold/20 flex items-center justify-center">
            <Bot size={18} className="text-ndfm-gold" />
          </div>
          <div className="flex-1">
            <p className="font-sans text-[13px] font-bold text-white">Asistente NDFM</p>
            <p className="font-sans text-[10px] text-white/40">IA basada en enseñanzas de la Casa</p>
          </div>
          <button onClick={onClose} className="p-2 text-white/40 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-full bg-ndfm-gold/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={13} className="text-ndfm-gold" />
                </div>
              )}
              <div className={`max-w-[85%] ${msg.role === "user" ? "order-first" : ""}`}>
                <div className={`rounded-2xl px-4 py-2.5 ${
                  msg.role === "user"
                    ? "bg-ndfm-gold/15 border border-ndfm-gold/20 text-white"
                    : "bg-white/5 border border-white/8 text-white/85"
                }`}>
                  <ReactMarkdown className="font-sans text-[13px] leading-relaxed prose prose-sm prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                    components={{
                      p: ({children}) => <p className="my-1">{children}</p>,
                      strong: ({children}) => <strong className="text-ndfm-gold font-bold">{children}</strong>,
                      ul: ({children}) => <ul className="my-1 ml-3 list-disc">{children}</ul>,
                      li: ({children}) => <li className="my-0.5 text-white/75">{children}</li>,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>
                {msg.links?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {msg.links.map((link, j) => (
                      <button key={j} onClick={() => { navigate(link.href); onClose(); window.scrollTo(0,0); }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ndfm-gold/10 border border-ndfm-gold/20 text-ndfm-gold font-sans text-[11px] font-bold hover:bg-ndfm-gold/20 transition-all">
                        <ExternalLink size={10} /> {link.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <User size={13} className="text-white/60" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-ndfm-gold/15 flex items-center justify-center shrink-0">
                <Bot size={13} className="text-ndfm-gold" />
              </div>
              <div className="bg-white/5 border border-white/8 rounded-2xl px-4 py-3">
                <Loader2 size={16} className="text-ndfm-gold animate-spin" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-white/8 shrink-0" style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}>
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Pregunta sobre NDFM..."
              className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-[13px] text-white placeholder-white/30 outline-none focus:border-ndfm-gold/40 font-sans"
            />
            <button type="submit" disabled={loading || !input.trim()}
              className="w-10 h-10 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center text-ndfm-gold hover:bg-ndfm-gold hover:text-ndfm-dark transition-all disabled:opacity-30">
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}