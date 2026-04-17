import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Mail, Loader2, Check, Send } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const TEMPLATES = [
  { key: "bienvenida", label: "Bienvenida", desc: "Email de bienvenida para nuevos miembros" },
  { key: "devocional", label: "Devocional", desc: "Notificación de devocional del día" },
  { key: "evento", label: "Evento", desc: "Invitación a próximo evento" },
  { key: "reporte", label: "Reporte Semanal", desc: "Resumen de actividad semanal" },
];

export default function TestEmailSender() {
  const { user } = useAuth();
  const [template, setTemplate] = useState("bienvenida");
  const [email, setEmail] = useState(user?.email || "");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);

  const handleSend = async () => {
    if (!email) return;
    setSending(true);
    setSent(null);
    const res = await base44.functions.invoke("sendTestEmail", { templateType: template, recipientEmail: email });
    setSent(res.data);
    setSending(false);
  };

  return (
    <div className="bg-ndfm-surface border border-sky-500/20 rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
          <Mail size={16} className="text-white" />
        </div>
        <div>
          <h4 className="font-sans font-bold text-white text-[14px]">Enviar Email de Prueba</h4>
          <p className="font-sans text-[10px] text-white/40">Verifica la plantilla y gráficos</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        {TEMPLATES.map(t => (
          <button key={t.key} onClick={() => setTemplate(t.key)}
            className={`text-left p-3 rounded-xl border transition-all ${template === t.key ? 'bg-sky-500/10 border-sky-500/30' : 'bg-black/20 border-white/5 hover:border-white/15'}`}>
            <p className={`font-sans text-[12px] font-bold ${template === t.key ? 'text-sky-400' : 'text-white/60'}`}>{t.label}</p>
            <p className="font-sans text-[9px] text-white/30 mt-0.5">{t.desc}</p>
          </button>
        ))}
      </div>

      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email destinatario"
        className="w-full px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-sans text-[13px] outline-none focus:border-sky-500 mb-3" />

      <button onClick={handleSend} disabled={sending || !email}
        className="w-full py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 text-white font-sans font-bold text-[12px] rounded-xl disabled:opacity-40 flex items-center justify-center gap-2">
        {sending ? <><Loader2 size={14} className="animate-spin" /> Enviando...</> : <><Send size={14} /> Enviar Prueba</>}
      </button>

      {sent && (
        <div className="mt-3 flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl p-3">
          <Check size={14} className="text-green-400" />
          <p className="font-sans text-[12px] text-green-400">Email enviado a {sent.sentTo} ({sent.template})</p>
        </div>
      )}
    </div>
  );
}