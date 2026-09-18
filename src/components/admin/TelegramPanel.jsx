import { useState } from "react";
import { Send, MessageSquare, CheckCircle, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function TelegramPanel() {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const TEMPLATES = [
    { label: "🙏 Invitación Servicio", text: "🙏 <b>¡Te esperamos este domingo!</b>\n\nServicio a las 10:00 AM\n📍 Nación de Fe Michigan\n\n¡Ven y trae a tu familia! 🙌" },
    { label: "📖 Devocional", text: "📖 <b>Devocional del día</b>\n\n\"Porque yo sé los planes que tengo para ustedes\" - Jeremías 29:11\n\n¡El Padre tiene un propósito para tu vida! 🌟" },
    { label: "🎉 Evento", text: "🎉 <b>¡Evento Especial!</b>\n\n📅 Fecha: \n⏰ Hora: \n📍 Lugar: Nación de Fe Michigan\n\n¡No te lo pierdas! Confirma tu asistencia." },
    { label: "📢 Anuncio", text: "📢 <b>Anuncio Importante</b>\n\n" },
  ];

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    setResult(null);
    try {
      const res = await base44.functions.invoke("sendTelegramMessage", { message, parse_mode: "HTML" });
      setResult({ success: true });
      setHistory(prev => [{ text: message.substring(0, 100), date: new Date().toLocaleString() }, ...prev.slice(0, 9)]);
      setMessage("");
    } catch (e) {
      setResult({ success: false, error: e.response?.data?.error || e.message });
    }
    setSending(false);
  };

  return (
    <div className="space-y-6">
      {/* Templates */}
      <div>
        <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-3">Plantillas Rápidas</h3>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t, i) => (
            <button key={i} onClick={() => setMessage(t.text)}
              className="px-4 py-2 rounded-xl bg-ndfm-surface border border-white/10 hover:border-ndfm-gold/40 font-sans text-[12px] text-white/70 hover:text-ndfm-gold transition-all">
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compose */}
      <div className="bg-ndfm-surface border border-white/10 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare size={18} className="text-ndfm-gold" />
          <h3 className="font-serif font-bold text-white text-[16px]">Redactar Mensaje</h3>
        </div>
        <p className="font-sans text-[11px] text-white/40 mb-2">Soporta HTML: &lt;b&gt;negrita&lt;/b&gt;, &lt;i&gt;cursiva&lt;/i&gt;, &lt;a href=""&gt;enlace&lt;/a&gt;</p>
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 mb-3">
          <p className="font-sans text-[11px] text-amber-400">💡 <strong>Tip:</strong> Para que todos los miembros reciban mensajes, el <code className="bg-black/20 px-1 rounded">TELEGRAM_CHAT_ID</code> debe ser el ID de un <strong>grupo o canal</strong> de Telegram (no un chat individual). Invita a todos los miembros al grupo/canal.</p>
        </div>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={6}
          placeholder="Escribe tu mensaje para la congregación..."
          className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[14px] focus:border-ndfm-gold outline-none resize-y mb-4"
        />
        
        {/* Preview */}
        {message && (
          <div className="bg-black/20 border border-white/5 rounded-xl p-4 mb-4">
            <p className="font-sans text-[10px] text-white/30 uppercase tracking-wider mb-2">Vista Previa</p>
            <div className="font-sans text-[13px] text-white/80 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: message }} />
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="font-sans text-[11px] text-white/30">{message.length} caracteres</span>
          <button onClick={handleSend} disabled={sending || !message.trim()}
            className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] px-6 py-3 rounded-full shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all">
            {sending ? <div className="w-4 h-4 border-2 border-ndfm-dark border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
            {sending ? "Enviando..." : "Enviar a Telegram"}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className={`flex items-center gap-3 px-5 py-3.5 rounded-xl border ${result.success ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
          {result.success ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span className="font-sans text-[13px] font-bold">{result.success ? "¡Mensaje enviado exitosamente!" : `Error: ${result.error}`}</span>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div>
          <h3 className="font-sans text-[12px] font-bold text-white/50 uppercase tracking-wider mb-3">Mensajes Recientes</h3>
          <div className="space-y-2">
            {history.map((h, i) => (
              <div key={i} className="bg-ndfm-surface border border-white/5 rounded-xl px-4 py-3 flex justify-between items-center">
                <span className="font-sans text-[12px] text-white/60 truncate flex-1">{h.text}...</span>
                <span className="font-sans text-[10px] text-white/30 shrink-0 ml-3">{h.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}