import { useState } from "react";
import { Send, Smile, Paperclip } from "lucide-react";
import { EMOJIS } from "./chatChannels";
import useTx from "@/components/conectar/useTx";

export default function ChatComposer({ channelName, uploading, onSend, onImage }) {
  const tx = useTx();
  const [text, setText] = useState("");
  const [emoji, setEmoji] = useState(false);
  const submit = (e) => { e.preventDefault(); if (!text.trim()) return; onSend(text, () => setText(text)); setText(""); setEmoji(false); };
  return (
    <div className="shrink-0 border-t border-calm-line bg-calm-paper p-3 lg:p-4" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
      <form onSubmit={submit} className="mx-auto flex max-w-4xl items-center gap-2">
        <div className="relative flex-1">
          <input value={text} onChange={e => setText(e.target.value)} aria-label={tx("Mensaje", "Message")} placeholder={tx(`Mensaje en ${channelName}…`, `Message ${channelName}…`)}
            className="min-h-11 w-full rounded-full border border-calm-line bg-calm-bg py-2.5 pl-4 pr-20 font-body text-[15px] text-calm-ink placeholder:text-calm-muted focus:border-calm-sage focus:outline-none" />
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
            <button type="button" onClick={() => setEmoji(!emoji)} aria-label={tx("Emojis", "Emojis")} className="rounded-full p-1.5 text-calm-muted hover:text-calm-sage"><Smile size={18} /></button>
            <label className="cursor-pointer rounded-full p-1.5 text-calm-muted hover:text-calm-sage" aria-label={tx("Adjuntar imagen", "Attach image")}>
              {uploading ? <span className="block h-4 w-4 animate-spin rounded-full border-2 border-calm-line border-t-calm-sage" /> : <Paperclip size={18} />}
              <input type="file" className="hidden" accept="image/*" onChange={onImage} disabled={uploading} />
            </label>
          </div>
        </div>
        <button type="submit" disabled={!text.trim()} aria-label={tx("Enviar", "Send")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sage text-calm-paper disabled:opacity-40"><Send size={16} className="ml-0.5" /></button>
      </form>
      {emoji && (
        <div className="mx-auto mt-2 flex max-w-4xl flex-wrap gap-1 rounded-2xl border border-calm-line bg-calm-bg p-2">
          {EMOJIS.map(e => <button type="button" key={e} onClick={() => { setText(t => t + e); setEmoji(false); }} className="flex h-9 w-9 items-center justify-center rounded-xl text-[18px] hover:bg-calm-sand">{e}</button>)}
        </div>
      )}
    </div>
  );
}