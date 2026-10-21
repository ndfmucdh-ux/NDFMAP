import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import ChatMessage from "./ChatMessage";
import ChatComposer from "./ChatComposer";
import useTx from "@/components/conectar/useTx";

export default function ChatRoom({ channel, messages, user, isAdmin, uploading, onBack, onSend, onImage, onReact, onDelete }) {
  const tx = useTx();
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length, channel.id]);

  const today = format(new Date(), "yyyy-MM-dd");
  const yesterday = format(new Date(Date.now() - 86400000), "yyyy-MM-dd");
  let lastDate = "";
  const name = tx(channel.name, channel.name_en);

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-calm-line bg-calm-paper px-4 py-3 lg:px-6">
        <button type="button" onClick={onBack} aria-label={tx("Volver a grupos", "Back to groups")} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand lg:hidden"><ArrowLeft size={18} /></button>
        <img src={channel.image} alt="" className="h-10 w-10 rounded-full object-cover" />
        <div className="min-w-0">
          <h2 className="truncate font-display text-xl leading-tight text-calm-ink">{name}</h2>
          <p className="truncate font-body text-xs text-calm-muted">{tx(channel.desc, channel.desc_en)}</p>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-calm-bg px-3 py-4 lg:px-8">
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 ? (
            <div className="py-20 text-center">
              <img src={channel.image} alt="" className="mx-auto mb-4 h-16 w-16 rounded-2xl object-cover" />
              <p className="font-display text-2xl text-calm-ink">{tx("Bienvenido a", "Welcome to")} {name}</p>
              <p className="mt-1 font-body text-sm text-calm-muted">{tx("Sé el primero en enviar un mensaje.", "Be the first to send a message.")}</p>
            </div>
          ) : messages.map((msg, i) => {
            const date = msg.created_date ? format(new Date(msg.created_date), "yyyy-MM-dd") : "";
            const showDate = date !== lastDate;
            lastDate = date;
            const prev = messages[i - 1];
            return (
              <div key={msg.id || i}>
                {showDate && date && (
                  <p className="my-5 text-center"><span className="rounded-full bg-calm-sand px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-widest text-calm-muted">
                    {date === today ? tx("Hoy", "Today") : date === yesterday ? tx("Ayer", "Yesterday") : format(new Date(date), "dd MMM yyyy")}
                  </span></p>
                )}
                <ChatMessage msg={msg} isMine={msg.user_email === user.email} sameUser={!showDate && prev?.user_email === msg.user_email} canDelete={isAdmin || msg.user_email === user.email} userEmail={user.email} onReact={onReact} onDelete={onDelete} />
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>
      <ChatComposer channelName={name} uploading={uploading} onSend={onSend} onImage={onImage} />
    </div>
  );
}