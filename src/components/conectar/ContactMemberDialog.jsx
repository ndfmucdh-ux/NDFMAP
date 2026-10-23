import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { calmInput, calmPrimary } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

// Messages a member by email without ever showing their address to the sender.
export default function ContactMemberDialog({ member, onClose }) {
  const tx = useTx();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const name = member?.profile_name || member?.full_name;

  const send = async (e) => {
    e.preventDefault();
    setSending(true); setError("");
    try {
      await base44.functions.invoke("contactDirectoryMember", { member_id: member.id, subject, message });
      toast.success(tx("Mensaje enviado.", "Message sent."));
      setSubject(""); setMessage(""); onClose();
    } catch (err) {
      setError(err?.response?.data?.error || tx("No se pudo enviar el mensaje.", "Could not send the message."));
    }
    setSending(false);
  };

  return (
    <Dialog open={!!member} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="calm-dialog bg-calm-paper text-calm-ink border-calm-line">
        <DialogHeader>
          <DialogTitle className="font-heading">{tx(`Escribir a ${name}`, `Message ${name}`)}</DialogTitle>
          <DialogDescription className="text-calm-muted">{tx("Tu nombre y correo se compartirán con este miembro para que pueda responderte.", "Your name and email will be shared with this member so they can reply.")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={send} className="space-y-3">
          <input className={calmInput} maxLength={120} value={subject} onChange={e => setSubject(e.target.value)} placeholder={tx("Asunto (opcional)", "Subject (optional)")} aria-label={tx("Asunto", "Subject")} />
          <textarea className={`${calmInput} min-h-32`} required minLength={5} maxLength={2000} value={message} onChange={e => setMessage(e.target.value)} placeholder={tx("Tu mensaje…", "Your message…")} aria-label={tx("Mensaje", "Message")} />
          {error && <p className="font-body text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={sending || message.trim().length < 5} className={`${calmPrimary} w-full justify-center`}>
            {sending && <Loader2 size={15} className="animate-spin" />} {tx("Enviar", "Send")}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}