import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Loader2, BookOpen, Heart, FileText, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ReactMarkdown from "react-markdown";

const QUICK_PROMPTS = [
  { icon: BookOpen, label: "Pregunta bíblica", prompt: "Tengo una pregunta sobre la Biblia: " },
  { icon: Heart, label: "Versículo de ánimo", prompt: "Necesito un versículo de ánimo porque " },
  { icon: FileText, label: "Petición de oración", prompt: "Ayúdame a redactar una petición de oración por " },
];

export default function AiPastoralChat({ onClose }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "¡Hola! Soy el asistente pastoral de NDFM. Puedo ayudarte con preguntas bíblicas, ofrecerte versículos de ánimo personalizados y ayudarte a redactar peticiones de oración. ¿En qué puedo servirte hoy? 🙏" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", content: text.trim() };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);

    const res = await base44.functions.invoke('pastoralAiAssistant', {
      message: text.trim(),
      conversationHistory: newMsgs.map(m => ({ role: m.role, content: m.content }))
    });

    setMessages([...newMsgs, { role: "assistant", content: res.data.response }]);
    setLoading(false);
  };

  return (
    <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-2xl overflow-hidden flex flex-col h-[500px] shadow-2xl">
      {/* Header */}
      <div className="shrink-0 px-5 py-4 bg-gradient-to-r from-ndfm-gold/10 to-purple-500/10 border-b border-white/8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ndfm-gold to-purple-500 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h3 className="font-sans text-[13px] font-bold text-white">Asistente Pastoral IA</h3>
            <p className="font-sans text-[9px] text-white/40">Preguntas bíblicas · Versículos · Peticiones</p>
          </div>
        </div>
        {onClose && <button onClick={onClose} className="text-white/30 hover:text-white"><X size={16} /></button>}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-[13px] leading-relaxed ${
              m.role === 'user'
                ? 'bg-ndfm-gold text-ndfm-dark font-serif rounded-br-sm'
                : 'bg-white/5 border border-white/8 text-white/80 rounded-bl-sm'
            }`}>
              {m.role === 'assistant' ? (
                <ReactMarkdown className="prose prose-sm prose-invert max-w-none [&>p]:my-1 [&>ul]:my-1 [&>ol]:my-1 [&>blockquote]:border-ndfm-gold [&>blockquote]:text-ndfm-gold/80 font-serif text-[13px]">
                  {m.content}
                </ReactMarkdown>
              ) : m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/8 rounded-2xl rounded-bl-sm px-4 py-3">
              <Loader2 size={16} className="text-ndfm-gold animate-spin" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2 flex gap-2 flex-wrap">
          {QUICK_PROMPTS.map((qp, i) => (
            <button key={i} onClick={() => setInput(qp.prompt)}
              className="flex items-center gap-1.5 bg-white/5 border border-white/8 rounded-full px-3 py-1.5 font-sans text-[10px] text-white/50 hover:text-ndfm-gold hover:border-ndfm-gold/30 transition-all">
              <qp.icon size={10} /> {qp.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="shrink-0 p-3 border-t border-white/8">
        <div className="flex items-center gap-2 bg-ndfm-dark border border-white/10 rounded-xl p-1.5 pl-4 focus-within:border-ndfm-gold transition-colors">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
            placeholder="Pregunta algo bíblico..."
            className="flex-1 bg-transparent text-[13px] font-serif text-white focus:outline-none placeholder:text-white/25"
          />
          <button onClick={() => sendMessage(input)} disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-lg bg-ndfm-gold flex items-center justify-center text-ndfm-dark hover:bg-ndfm-gold-light disabled:opacity-40 shrink-0 transition-colors">
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}