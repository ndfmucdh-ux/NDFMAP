import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Loader2, Mic } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';
import useDraggableFloat from '@/hooks/useDraggableFloat';
import { toast } from 'sonner';

const STORAGE_KEY = 'ndfm_chat_conv_id';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [convId, setConvId] = useState(() => localStorage.getItem(STORAGE_KEY) || null);
  const [loading, setLoading] = useState(false);
  const [initFailed, setInitFailed] = useState(false);
  const messagesEndRef = useRef(null);

  // When widget opens, restore existing conversation or create new one
  useEffect(() => {
    if (!isOpen) return;
    if (convId) {
      restoreConversation(convId);
    } else {
      initChat();
    }
  }, [isOpen]);

  // Subscribe to updates when convId changes
  useEffect(() => {
    if (convId) {
      const unsub = base44.agents.subscribeToConversation(convId, (data) => {
        setMessages(data.messages || []);
        setLoading(false);
      });
      return unsub;
    }
  }, [convId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const restoreConversation = async (id) => {
    try {
      setLoading(true);
      const conv = await base44.agents.getConversation(id);
      setMessages(conv.messages || []);
      setLoading(false);
    } catch {
      // Conversation expired or deleted — start fresh
      localStorage.removeItem(STORAGE_KEY);
      setConvId(null);
      initChat();
    }
  };

  const initChat = async () => {
    try {
      setLoading(true);
      setInitFailed(false);
      let userName = "";
      try { const me = await base44.auth.me(); userName = me?.full_name || ""; } catch {}
      const conv = await base44.agents.createConversation({
        agent_name: 'app_guide',
        metadata: { name: 'Asistente de App' }
      });
      setConvId(conv.id);
      localStorage.setItem(STORAGE_KEY, conv.id);

      await base44.agents.addMessage(conv, {
        role: 'user',
        content: userName ? `Hola, mi nombre es ${userName}` : 'Hola'
      });
    } catch (e) {
      console.error(e);
      setLoading(false);
      setInitFailed(true);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !convId) return;
    
    const text = input;
    setInput('');
    setLoading(true);
    
    try {
      const conv = await base44.agents.getConversation(convId);
      await base44.agents.addMessage(conv, {
        role: 'user',
        content: text
      });
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const handleNewConversation = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConvId(null);
    setMessages([]);
    initChat();
  };

  const { ref: dragRef, style: dragStyle, handlers: dragHandlers, wasDragged } = useDraggableFloat("ndfm_chat_pos", { right: 16, bottom: 70 });

  return (
    <div ref={dragRef} className="z-[90] flex flex-col items-end" style={dragStyle} {...dragHandlers}>
      {isOpen && (
        <div className="w-[350px] max-w-[calc(100vw-48px)] h-[500px] max-h-[70vh] bg-ndfm-surface border border-[rgba(209,171,92,0.3)] rounded-2xl mb-4 flex flex-col shadow-2xl overflow-hidden animate-fade-up">
          <div className="bg-ndfm-dark p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-ndfm-gold/30 flex items-center justify-center bg-black shrink-0">
                <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e6dc854fc_IMG_1323.JPG" alt="Ap Dan" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-[14px]">Ap Dan</h3>
                <p className="font-sans text-[10px] text-ndfm-gold">Asistente Virtual</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleNewConversation} className="text-white/30 hover:text-ndfm-gold transition-colors p-1.5 rounded-lg hover:bg-white/5" title="Nueva conversación">
                <MessageCircle size={14} />
              </button>
              <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.filter(m => m.role !== 'system').map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] rounded-2xl px-4 py-2 text-[13px] font-sans ${msg.role === 'user' ? 'bg-ndfm-gold text-ndfm-dark rounded-br-sm' : 'bg-white/5 text-white/90 border border-white/10 rounded-bl-sm'}`}>
                  {msg.role === 'assistant' ? (
                     <ReactMarkdown className="prose prose-sm prose-invert max-w-none [&>p]:mb-1 [&>p]:mt-0 [&>a]:text-ndfm-gold [&>a]:underline">
                        {msg.content}
                     </ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-ndfm-gold" />
                  <span className="text-[12px] text-white/50 font-sans">Escribiendo...</span>
                </div>
              </div>
            )}
            {initFailed && (
              <div className="text-center py-4">
                <p className="font-sans text-[12px] text-white/40 mb-2">No se pudo conectar con el asistente.</p>
                <button onClick={initChat} className="font-sans text-[12px] text-ndfm-gold hover:underline">Reintentar</button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSend} className="p-3 border-t border-white/10 bg-ndfm-dark flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe o habla..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[13px] text-white font-sans focus:outline-none focus:border-ndfm-gold transition-colors"
            />
            <button type="button" onClick={() => {
              if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) { toast.error('Tu navegador no soporta reconocimiento de voz'); return; }
              const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
              const rec = new SR(); rec.lang = 'es-ES'; rec.interimResults = false;
              rec.onresult = (e) => { const t = e.results[0][0].transcript; setInput(prev => prev ? prev + ' ' + t : t); };
              rec.start();
            }} className="w-10 h-10 rounded-xl flex-shrink-0 bg-white/5 border border-white/10 text-white/60 flex items-center justify-center hover:bg-white/10 hover:text-ndfm-gold transition-colors">
              <Mic size={16} />
            </button>
            <button type="submit" disabled={!input.trim() || loading} className="w-10 h-10 rounded-xl flex-shrink-0 bg-ndfm-gold text-ndfm-dark flex items-center justify-center disabled:opacity-50 hover:bg-ndfm-gold-light transition-colors">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
      
      <button 
        onClick={() => { if (!wasDragged()) setIsOpen(!isOpen); }}
        className={`w-14 h-14 rounded-full overflow-hidden flex items-center justify-center shadow-[0_4px_20px_rgba(209,171,92,0.4)] transition-transform hover:scale-105 ${isOpen ? 'bg-ndfm-dark text-white border border-white/10' : 'bg-black border border-ndfm-gold/30'}`}
      >
        {isOpen ? <X size={24} /> : <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/e6dc854fc_IMG_1323.JPG" alt="Ap Dan" className="w-full h-full object-cover" />}
      </button>
    </div>
  );
}