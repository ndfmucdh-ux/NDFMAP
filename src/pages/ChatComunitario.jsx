import { useState, useEffect, useRef } from "react";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import Nav from "@/components/Nav";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import ChatLobby from "@/components/conectar/chat/ChatLobby";
import ChatMessage from "@/components/conectar/chat/ChatMessage";
import ChatComposer from "@/components/conectar/chat/ChatComposer";
import { calmPrimary } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

export default function ChatComunitario() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [channel, setChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const endRef = useRef(null);

  const loadMessages = async () => { if (channel) setMessages(await base44.entities.MensajeChat.filter({ canal: channel.id }, "created_date", 100)); };

  useEffect(() => {
    if (!channel) return undefined;
    loadMessages();
    const unsub = base44.entities.MensajeChat.subscribe((event) => {
      if (event.type === "create" && event.data?.canal === channel.id) setMessages(prev => [...prev, event.data]);
      else if (event.type === "delete") setMessages(prev => prev.filter(m => m.id !== event.id));
      else if (event.type === "update") setMessages(prev => prev.map(m => (m.id === event.id ? event.data : m)));
    });
    return unsub;
  }, [channel?.id]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  const author = () => ({ canal: channel.id, user_email: user.email, user_name: user.profile_name || user.full_name, user_avatar: user.avatar_url || "", reactions: [] });
  const send = async (text, restore) => {
    try { await base44.entities.MensajeChat.create({ ...author(), text }); }
    catch (err) { console.error(err); restore(); toast.error(tx("No se pudo enviar el mensaje.", "Could not send the message.")); }
  };
  const sendImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try { const { file_url } = await base44.integrations.Core.UploadFile({ file }); await base44.entities.MensajeChat.create({ ...author(), text: `📷 [Imagen](${file_url})` }); }
    catch (err) { console.error(err); toast.error(tx("No se pudo enviar la imagen.", "Could not send the image.")); }
    setUploading(false);
    e.target.value = "";
  };
  const react = async (msg, emoji) => {
    const list = [...(msg.reactions || [])];
    const idx = list.findIndex(r => r.emoji === emoji && r.user_email === user.email);
    if (idx >= 0) list.splice(idx, 1); else list.push({ emoji, user_email: user.email });
    setMessages(prev => prev.map(m => (m.id === msg.id ? { ...m, reactions: list } : m)));
    try { await base44.entities.MensajeChat.update(msg.id, { reactions: list }); } catch { loadMessages(); }
  };
  const remove = async (id) => {
    if (!confirm(tx("¿Eliminar este mensaje?", "Delete this message?"))) return;
    await base44.entities.MensajeChat.delete(id);
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  if (!user || !channel) {
    return (
      <SpaceFrame showHeader={false}>
        <ConnectHero pageId="chat-comunitario" tag={tx("Comunidad", "Community")} title={tx("Chat Comunitario", "Community Chat")}
          subtitle={tx("Conversaciones en tiempo real con la familia NDFM.", "Real-time conversations with the NDFM family.")}
          image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1800&q=80" />
        {user ? <ChatLobby onSelect={setChannel} /> : (
          <main className="mx-auto max-w-3xl px-5 py-12">
            <ConnectEmpty icon={MessageCircle} title={tx("Inicia sesión para conversar", "Sign in to chat")} text={tx("Únete a los grupos de la comunidad.", "Join the community groups.")}>
              <button type="button" onClick={() => base44.auth.redirectToLogin(window.location.href)} className={calmPrimary}>{tx("Iniciar sesión", "Sign in")}</button>
            </ConnectEmpty>
          </main>
        )}
      </SpaceFrame>
    );
  }

  let lastDate = "";
  const today = format(new Date(), "yyyy-MM-dd");
  const yesterday = format(new Date(Date.now() - 86400000), "yyyy-MM-dd");

  return (
    <div className="calm-space no-global-pad flex flex-col" style={{ height: "100dvh" }}>
      <Nav />
      <div className="flex shrink-0 items-center gap-3 border-b border-calm-line bg-calm-paper px-4 py-3">
        <button type="button" onClick={() => setChannel(null)} aria-label={tx("Volver a grupos", "Back to groups")} className="flex h-10 w-10 items-center justify-center rounded-full text-calm-muted hover:bg-calm-sand"><ArrowLeft size={18} /></button>
        <img src={channel.image} alt="" className="h-10 w-10 rounded-full object-cover" />
        <div className="min-w-0"><h1 className="truncate font-heading text-base font-semibold text-calm-ink">{tx(channel.name, channel.name_en)}</h1><p className="truncate font-body text-xs text-calm-muted">{tx(channel.desc, channel.desc_en)}</p></div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 lg:px-6">
        <div className="mx-auto max-w-4xl">
          {messages.length === 0 ? (
            <div className="py-16 text-center"><img src={channel.image} alt="" className="mx-auto mb-4 h-16 w-16 rounded-2xl object-cover" /><p className="font-display text-2xl text-calm-ink">{tx("Bienvenido a", "Welcome to")} {tx(channel.name, channel.name_en)}</p><p className="mt-1 font-body text-sm text-calm-muted">{tx("Sé el primero en enviar un mensaje.", "Be the first to send a message.")}</p></div>
          ) : messages.map((msg, i) => {
            const date = msg.created_date ? format(new Date(msg.created_date), "yyyy-MM-dd") : "";
            const showDate = date !== lastDate;
            lastDate = date;
            const prev = messages[i - 1];
            return (
              <div key={msg.id || i}>
                {showDate && date && <p className="my-4 text-center font-body text-xs uppercase tracking-widest text-calm-muted">{date === today ? tx("Hoy", "Today") : date === yesterday ? tx("Ayer", "Yesterday") : format(new Date(date), "dd MMM yyyy")}</p>}
                <ChatMessage msg={msg} isMine={msg.user_email === user.email} sameUser={!showDate && prev?.user_email === msg.user_email} canDelete={isAdmin || msg.user_email === user.email} userEmail={user.email} onReact={react} onDelete={remove} />
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>
      <ChatComposer channelName={tx(channel.name, channel.name_en)} uploading={uploading} onSend={send} onImage={sendImage} />
    </div>
  );
}