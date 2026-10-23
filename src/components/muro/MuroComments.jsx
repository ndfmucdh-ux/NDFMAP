import { useState } from "react";
import { Send } from "lucide-react";
import useTx from "@/components/conectar/useTx";
import { calmInput } from "@/components/conectar/connectStyles";

export default function MuroComments({ comments, loading, canComment, onSubmit, sending = false }) {
  const tx = useTx();
  const [text, setText] = useState("");
  const send = async () => {
    if (!text.trim() || sending) return;
    const draft = text;
    setText('');
    const saved = await onSubmit(draft);
    if (!saved) setText(current => current || draft);
  };
  return (
    <div className="mt-3 space-y-3 border-t border-calm-line pt-4">
      {loading ? (
        <div className="flex justify-center py-3"><div className="h-5 w-5 animate-spin rounded-full border-2 border-calm-line border-t-calm-sage" /></div>
      ) : comments.length === 0 ? (
        <p className="py-2 text-center font-body text-xs text-calm-muted">{tx("Sin comentarios aún", "No comments yet")}</p>
      ) : comments.map(c => (
        <div key={c.id} className="flex gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-calm-sand font-body text-xs font-semibold text-calm-sage">{(c.user_name || "A")[0]}</span>
          <div className="flex-1 rounded-xl bg-calm-bg px-3 py-2">
            <p className="font-body text-xs font-semibold text-calm-ink">{c.user_name}</p>
            <p className="font-body text-sm text-calm-muted">{c.text}</p>
          </div>
        </div>
      ))}
      {canComment && (
        <div className="flex gap-2 pt-1">
          <input className={calmInput} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder={tx("Escribe un comentario…", "Write a comment…")} aria-label={tx("Comentario", "Comment")} />
          <button type="button" onClick={send} disabled={sending || !text.trim()} aria-busy={sending} aria-label={tx("Enviar", "Send")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sage text-calm-paper disabled:opacity-40"><Send size={15} /></button>
        </div>
      )}
    </div>
  );
}