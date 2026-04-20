import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Send, Bell, Users, User, Megaphone, Loader2, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";

const TYPES = [
  { value: "evento", label: "Evento", icon: "📅" },
  { value: "mensaje", label: "Mensaje", icon: "💬" },
  { value: "sistema", label: "Sistema", icon: "⚙️" },
  { value: "ministerio", label: "Ministerio", icon: "⛪" },
  { value: "mentoria", label: "Mentoría", icon: "🎓" },
];

const SEGMENTS = [
  { value: "", label: "Todos" },
  { value: "lideres", label: "Líderes" },
  { value: "jovenes", label: "Jóvenes" },
  { value: "matrimonios", label: "Matrimonios" },
  { value: "voluntarios", label: "Voluntarios" },
  { value: "mentores", label: "Mentores" },
];

export default function PushNotificationPanel({ onClose }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("sistema");
  const [segment, setSegment] = useState("");
  const [targetMode, setTargetMode] = useState("broadcast");
  const [targetEmails, setTargetEmails] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!title || !message) { toast.error("Título y mensaje son requeridos"); return; }
    setSending(true);
    const payload = { title, message, type, segment };
    if (targetMode === "specific" && targetEmails.trim()) {
      payload.targetEmails = targetEmails.split(",").map(e => e.trim()).filter(Boolean);
    }
    const res = await base44.functions.invoke("sendPushNotification", payload);
    if (res.data?.success) {
      setSent(true);
      toast.success("¡Notificación enviada exitosamente!");
      setTimeout(() => { setSent(false); setTitle(""); setMessage(""); }, 3000);
    } else {
      toast.error(res.data?.error || "Error enviando notificación");
    }
    setSending(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/30 rounded-3xl p-6 w-full max-w-[520px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-ndfm-gold/15 flex items-center justify-center"><Megaphone size={18} className="text-ndfm-gold" /></div>
            <h3 className="font-serif font-bold text-white text-[18px]">Enviar Notificación</h3>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>

        <div className="space-y-4">
          {/* Type */}
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider font-bold mb-2">Tipo</label>
            <div className="flex gap-2 flex-wrap">
              {TYPES.map(t => (
                <button key={t.value} onClick={() => setType(t.value)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-sans text-[11px] font-bold border transition-all ${type === t.value ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-white/3 border-white/8 text-white/40 hover:border-white/20"}`}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target */}
          <div>
            <label className="block font-sans text-[10px] text-white/40 uppercase tracking-wider font-bold mb-2">Destinatario</label>
            <div className="flex gap-2 mb-3">
              <button onClick={() => setTargetMode("broadcast")} className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-sans text-[11px] font-bold border transition-all ${targetMode === "broadcast" ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-white/3 border-white/8 text-white/40"}`}>
                <Users size={13} /> Broadcast
              </button>
              <button onClick={() => setTargetMode("specific")} className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-sans text-[11px] font-bold border transition-all ${targetMode === "specific" ? "bg-ndfm-gold/15 border-ndfm-gold/40 text-ndfm-gold" : "bg-white/3 border-white/8 text-white/40"}`}>
                <User size={13} /> Específicos
              </button>
            </div>
            {targetMode === "broadcast" ? (
              <div className="flex gap-2 flex-wrap">
                {SEGMENTS.map(s => (
                  <button key={s.value} onClick={() => setSegment(s.value)} className={`px-3 py-1.5 rounded-lg font-sans text-[10px] font-bold border transition-all ${segment === s.value ? "bg-ndfm-gold/15 border-ndfm-gold/30 text-ndfm-gold" : "bg-white/3 border-white/8 text-white/30"}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            ) : (
              <textarea value={targetEmails} onChange={e => setTargetEmails(e.target.value)} placeholder="email1@gmail.com, email2@gmail.com" rows={2} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[12px] text-white focus:border-ndfm-gold outline-none resize-none" />
            )}
          </div>

          {/* Title */}
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Título de la notificación *" className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[14px] font-bold text-white focus:border-ndfm-gold outline-none" />

          {/* Message */}
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Mensaje *" rows={3} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 font-sans text-[13px] text-white focus:border-ndfm-gold outline-none resize-none" />

          {/* Preview */}
          <div className="bg-black/40 border border-white/8 rounded-2xl p-4">
            <p className="font-sans text-[9px] text-white/30 uppercase tracking-wider font-bold mb-2">Vista previa</p>
            <div className="flex items-start gap-3">
              <Bell size={16} className="text-ndfm-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-sans text-[13px] text-white font-bold">{title || "Título..."}</p>
                <p className="font-sans text-[11px] text-white/50 mt-0.5">{message || "Mensaje..."}</p>
              </div>
            </div>
          </div>

          {/* Send button */}
          <button onClick={handleSend} disabled={sending || !title || !message} className="w-full py-3.5 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] rounded-xl shadow-gold hover:bg-ndfm-gold-light disabled:opacity-40 transition-all flex items-center justify-center gap-2">
            {sending ? <Loader2 size={16} className="animate-spin" /> : sent ? <><CheckCircle2 size={16} /> ¡Enviado!</> : <><Send size={16} /> Enviar Notificación</>}
          </button>
        </div>
      </div>
    </div>
  );
}