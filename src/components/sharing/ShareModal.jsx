import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { X, Send, UserPlus, Eye, Edit2, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ShareModal({ item, onClose, onUpdated }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleShare = async () => {
    if (!email.trim()) return;
    setSending(true);
    setError("");
    try {
      await base44.functions.invoke("sendShareInvite", {
        itemId: item.id,
        email: email.trim(),
        role,
        message: message.trim()
      });
      onUpdated();
      setEmail("");
      setMessage("");
    } catch (e) {
      setError(e?.response?.data?.error || "Error al compartir");
    }
    setSending(false);
  };

  const sharedWith = item.shared_with || [];

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl w-full max-w-[440px] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <h3 className="font-serif font-bold text-white text-[18px]">Compartir "{item.title}"</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          {/* Invite form */}
          <div>
            <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider block mb-2">
              <UserPlus size={11} className="inline mr-1" /> Invitar por Email
            </label>
            <div className="flex gap-2">
              <input
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="nombre@email.com"
                className="flex-1 bg-black/30 border border-white/10 rounded-xl px-3 py-2.5 text-white font-sans text-[13px] focus:border-ndfm-gold outline-none"
              />
              <NativeSelect
                value={role}
                onChange={e => setRole(e.target.value)}
                className="bg-black/30 border border-white/10 rounded-xl px-2 py-2.5 text-white/70 font-sans text-[12px] focus:border-ndfm-gold outline-none"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </NativeSelect>
            </div>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Mensaje opcional..."
              rows={2}
              className="w-full mt-2 bg-black/20 border border-white/8 rounded-xl px-3 py-2 text-white/70 font-sans text-[12px] focus:border-ndfm-gold outline-none resize-none"
            />
            {error && <p className="font-sans text-[11px] text-red-400 mt-1">{error}</p>}
            <button
              onClick={handleShare}
              disabled={sending || !email.trim()}
              className="mt-2 w-full bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[13px] py-2.5 rounded-xl disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Enviar Invitación
            </button>
          </div>

          {/* Current shares */}
          {sharedWith.length > 0 && (
            <div>
              <label className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider block mb-2">
                Personas con Acceso
              </label>
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {sharedWith.map((s, i) => (
                  <div key={i} className="flex items-center justify-between bg-white/3 border border-white/5 rounded-xl px-3 py-2">
                    <div>
                      <p className="font-sans text-[12px] text-white/70">{s.name || s.email}</p>
                      {s.name && <p className="font-sans text-[10px] text-white/30">{s.email}</p>}
                    </div>
                    <span className={`font-sans text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      s.role === "editor" ? "bg-blue-500/20 text-blue-400" : "bg-white/10 text-white/50"
                    }`}>
                      {s.role === "editor" ? <><Edit2 size={8} className="inline mr-0.5" /> Editor</> : <><Eye size={8} className="inline mr-0.5" /> Viewer</>}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}