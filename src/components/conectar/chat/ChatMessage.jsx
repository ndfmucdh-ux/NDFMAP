import { User, Trash2, Smile } from "lucide-react";
import { format } from "date-fns";
import { QUICK_REACTIONS } from "./chatChannels";
import useTx from "@/components/conectar/useTx";

function renderContent(text) {
  const img = text.match(/📷 \[Imagen\]\((https?:\/\/[^)]+)\)/);
  if (img) return <img src={img[1]} alt="" className="mt-1 max-w-[260px] cursor-pointer rounded-xl" onClick={() => window.open(img[1], "_blank")} />;
  return text.split(/(@[a-zA-ZáéíóúñÁÉÍÓÚÑ0-9_ ]+)/g).map((p, i) => p.startsWith("@") ? <span key={i} className="font-semibold underline decoration-dotted">{p}</span> : <span key={i}>{p}</span>);
}

export default function ChatMessage({ msg, isMine, sameUser, canDelete, userEmail, onReact, onDelete }) {
  const tx = useTx();
  const counts = {};
  (msg.reactions || []).forEach(r => { counts[r.emoji] = counts[r.emoji] || { count: 0, me: false }; counts[r.emoji].count++; if (r.user_email === userEmail) counts[r.emoji].me = true; });
  return (
    <div className={`group flex gap-2.5 ${isMine ? "flex-row-reverse" : ""} ${sameUser ? "mt-1" : "mt-4"}`}>
      <div className="w-8 shrink-0">
        {!sameUser && <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-calm-sand">{msg.user_avatar ? <img src={msg.user_avatar} alt="" className="h-full w-full object-cover" /> : <User size={13} className="text-calm-sage" />}</span>}
      </div>
      <div className={`flex max-w-[78%] flex-col ${isMine ? "items-end" : "items-start"}`}>
        {!sameUser && <p className="mb-1 px-1 font-body text-xs"><span className="font-semibold text-calm-ink">{msg.user_name}</span>{msg.created_date && <span className="ml-2 text-calm-muted">{format(new Date(msg.created_date), "HH:mm")}</span>}</p>}
        <div className={`relative px-4 py-2.5 font-body text-[15px] leading-relaxed ${isMine ? "rounded-2xl rounded-tr-md bg-calm-sage text-calm-paper" : "rounded-2xl rounded-tl-md border border-calm-line bg-calm-paper text-calm-ink"}`}>
          {renderContent(msg.text)}
          {canDelete && msg.id && <button type="button" onClick={() => onDelete(msg.id)} aria-label={tx("Eliminar mensaje", "Delete message")} className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-calm-line bg-calm-paper text-calm-accent opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"><Trash2 size={12} /></button>}
        </div>
        <div className={`mt-1 flex flex-wrap items-center gap-1 ${isMine ? "justify-end" : ""}`}>
          {Object.entries(counts).map(([emoji, d]) => (
            <button type="button" key={emoji} onClick={() => onReact(msg, emoji)} className={`rounded-full border px-2 py-0.5 font-body text-xs ${d.me ? "border-calm-sage bg-calm-sand text-calm-ink" : "border-calm-line bg-calm-paper text-calm-muted"}`}>{emoji} {d.count}</button>
          ))}
          <div className="group/picker relative opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <button type="button" aria-label={tx("Reaccionar", "React")} className="rounded-full p-1 text-calm-muted hover:text-calm-sage"><Smile size={14} /></button>
            <div className="absolute bottom-full left-0 z-10 mb-1 hidden gap-0.5 rounded-xl border border-calm-line bg-calm-paper p-1 shadow-lg group-focus-within/picker:flex group-hover/picker:flex">
              {QUICK_REACTIONS.map(e => <button type="button" key={e} onClick={() => onReact(msg, e)} className="flex h-8 w-8 items-center justify-center rounded-lg text-[15px] hover:bg-calm-sand">{e}</button>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}