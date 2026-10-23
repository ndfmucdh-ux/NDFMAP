import { useState, useEffect, useMemo } from "react";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Nav from "@/components/Nav";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import ChatChannelList from "@/components/conectar/chat/ChatChannelList";
import ChatRoom from "@/components/conectar/chat/ChatRoom";
import { calmPrimary } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

export default function ChatComunitario() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [channel, setChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [previews, setPreviews] = useState({});
  const [uploading, setUploading] = useState(false);

  const [reactions, setReactions] = useState([]);
  const loadReactions = async () => { if (channel) setReactions(await base44.entities.MensajeReaccion.filter({ canal: channel.id }, "created_date", 1000)); };
  const loadMessages = async () => { if (channel) setMessages(await base44.entities.MensajeChat.filter({ canal: channel.id }, "created_date", 100)); };

  // Latest message per channel for the list previews.
  useEffect(() => {
    if (!user) return;
    base44.entities.MensajeChat.list("-created_date", 200).then(list => {
      const map = {};
      list.forEach(m => { if (!map[m.canal]) map[m.canal] = m; });
      setPreviews(map);
    }).catch(() => {});
  }, [user?.email]);

  useEffect(() => {
    if (!user) return undefined;
    if (channel) { loadMessages(); loadReactions(); } else { setMessages([]); setReactions([]); }
    const unsubReactions = base44.entities.MensajeReaccion.subscribe((event) => {
      if (!channel) return;
      if (event.type === "create" && event.data?.canal === channel.id) setReactions(prev => prev.some(r => r.id === event.data.id) ? prev : [...prev, event.data]);
      else if (event.type === "delete") setReactions(prev => prev.filter(r => r.id !== event.id));
    });
    const unsub = base44.entities.MensajeChat.subscribe((event) => {
      if (event.type === "create" && event.data) setPreviews(p => ({ ...p, [event.data.canal]: event.data }));
      if (!channel) return;
      if (event.type === "create" && event.data?.canal === channel.id) setMessages(prev => prev.some(m => m.id === event.data.id) ? prev : [...prev, event.data]);
      else if (event.type === "delete") setMessages(prev => prev.filter(m => m.id !== event.id));
      else if (event.type === "update") setMessages(prev => prev.map(m => (m.id === event.id ? event.data : m)));
    });
    return () => { unsub(); unsubReactions(); };
  }, [channel?.id, user?.email]);

  const messagesWithReactions = useMemo(() => {
    const byMsg = {};
    reactions.forEach(r => { (byMsg[r.mensaje_id] ||= []).push(r); });
    return messages.map(m => ({ ...m, reactions: byMsg[m.id] || [] }));
  }, [messages, reactions]);

  const author = () => ({ canal: channel.id, user_email: user.email, user_name: user.profile_name || user.full_name, user_avatar: user.avatar_url || "" });
  const send = async (text, restore) => {
    try { await base44.entities.MensajeChat.create({ ...author(), text }); }
    catch (err) { console.error(err); restore(); toast.error(tx("No se pudo enviar el mensaje.", "Could not send the message.")); }
  };
  const sendImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try { const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file }); await base44.entities.MensajeChat.create({ ...author(), text: `📷 [Imagen](${file_uri})` }); }
    catch (err) { console.error(err); toast.error(tx("No se pudo enviar la imagen.", "Could not send the image.")); }
    setUploading(false);
    e.target.value = "";
  };
  // Reactions live in their own table, so members never edit someone else's message.
  const react = async (msg, emoji) => {
    const mine = reactions.find(r => r.mensaje_id === msg.id && r.emoji === emoji && r.user_email === user.email);
    try {
      if (mine) {
        setReactions(prev => prev.filter(r => r.id !== mine.id));
        await base44.entities.MensajeReaccion.delete(mine.id);
      } else {
        const tempId = `tmp-${Date.now()}`;
        const fields = { mensaje_id: msg.id, canal: channel.id, emoji, user_email: user.email };
        setReactions(prev => [...prev, { id: tempId, ...fields }]);
        const created = await base44.entities.MensajeReaccion.create(fields);
        setReactions(prev => prev.some(r => r.id === created.id) ? prev.filter(r => r.id !== tempId) : prev.map(r => (r.id === tempId ? created : r)));
      }
    } catch { loadReactions(); }
  };
  const remove = async (id) => {
    if (!confirm(tx("¿Eliminar este mensaje?", "Delete this message?"))) return;
    await base44.entities.MensajeChat.delete(id);
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  if (!user) {
    return (
      <SpaceFrame showHeader={false}>
        <ConnectHero pageId="chat-comunitario" tag={tx("Comunidad", "Community")} title={tx("Chat Comunitario", "Community Chat")}
          subtitle={tx("Conversaciones en tiempo real con la familia NDFM.", "Real-time conversations with the NDFM family.")}
          image="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1800&q=80" />
        <main className="mx-auto max-w-3xl px-5 py-12">
          <ConnectEmpty icon={MessageCircle} title={tx("Inicia sesión para conversar", "Sign in to chat")} text={tx("Únete a los grupos de la comunidad.", "Join the community groups.")}>
            <button type="button" onClick={() => base44.auth.redirectToLogin(window.location.href)} className={calmPrimary}>{tx("Iniciar sesión", "Sign in")}</button>
          </ConnectEmpty>
        </main>
      </SpaceFrame>
    );
  }

  return (
    <div className="calm-space no-global-pad flex flex-col bg-calm-bg" style={{ height: "100dvh" }}>
      <Nav />
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 lg:px-6 lg:py-6">
        <div className="flex min-h-0 w-full flex-1 overflow-hidden lg:rounded-3xl lg:border lg:border-calm-line lg:bg-calm-paper">
          <aside className={`${channel ? "hidden lg:block" : "block"} w-full shrink-0 bg-calm-bg lg:w-[340px] lg:border-r lg:border-calm-line`}>
            <ChatChannelList activeId={channel?.id} previews={previews} onSelect={setChannel} />
          </aside>
          <section className={`${channel ? "flex" : "hidden lg:flex"} min-w-0 flex-1`}>
            {channel ? (
              <ChatRoom channel={channel} messages={messages} user={user} isAdmin={isAdmin} uploading={uploading}
                onBack={() => setChannel(null)} onSend={send} onImage={sendImage} onReact={react} onDelete={remove} />
            ) : (
              <div className="m-auto max-w-sm px-6 text-center">
                <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-calm-sand text-calm-sage"><MessageCircle size={26} /></span>
                <p className="font-display text-2xl text-calm-ink">{tx("Elige un grupo", "Choose a group")}</p>
                <p className="mt-1 font-body text-sm text-calm-muted">{tx("Conversa en tiempo real con la familia NDFM.", "Talk in real time with the NDFM family.")}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}