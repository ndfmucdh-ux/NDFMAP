import { useState, useEffect } from "react";
import { Video, Heart, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ConnectStats from "@/components/conectar/ConnectStats";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import VideoTestimonyCard from "@/components/conectar/VideoTestimonyCard";
import VideoTestimonyForm from "@/components/conectar/VideoTestimonyForm";
import VideoTestimonyViewer from "@/components/conectar/VideoTestimonyViewer";
import { calmPrimary } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";
import useOptimisticRecords from '@/hooks/useOptimisticRecords';

/** Video testimonies (TestimonioVideo entity) with likes and comments. */
export default function VideoTestimonyFeed({ user, isAdmin }) {
  const tx = useTx();
  const { records: videos, setRecords: setVideos, updateRecord } = useOptimisticRecords('TestimonioVideo');
  const { records: comments, setRecords: setComments, createRecord: createComment } = useOptimisticRecords('TestimonioComentario');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [active, setActive] = useState(null);

  const loadData = async () => {
    const [v, c] = await Promise.all([
      base44.entities.TestimonioVideo.list("-created_date", 100),
      base44.entities.TestimonioComentario.list("-created_date", 500),
    ]);
    setVideos(v); setComments(c); setLoading(false);
  };
  useEffect(() => { loadData(); }, []);

  const handleSave = async (form) => {
    try {
      await base44.entities.TestimonioVideo.create({ ...form, persona: user?.full_name || "Anónimo", aprobado: isAdmin });
      setShowForm(false); loadData();
      if (!isAdmin) toast.success(tx("Tu testimonio será publicado tras la revisión pastoral.", "Your testimony will appear after pastoral review."));
    } catch { toast.error(tx("Error guardando testimonio", "Could not save testimony")); }
  };
  const handleApprove = async (id) => { await base44.entities.TestimonioVideo.update(id, { aprobado: true }); loadData(); };
  const handleDelete = async (id) => { if (!confirm(tx("¿Eliminar este testimonio?", "Delete this testimony?"))) return; await base44.entities.TestimonioVideo.delete(id); loadData(); };
  const handleLike = async (video) => {
    if (!user) { toast.error(tx("Inicia sesión para dar me gusta.", "Sign in to like.")); return; }
    const liked = video.liked_by?.includes(user.email);
    await updateRecord(video.id, { likes: Math.max(0, (video.likes || 0) + (liked ? -1 : 1)), liked_by: liked ? video.liked_by.filter(email => email !== user.email) : [...(video.liked_by || []), user.email] }, async () => {
      const { data } = await base44.functions.invoke('toggleTestimonyLike', { kind: 'video', id: video.id });
      return { likes: data.likes, liked_by: data.liked_by };
    });
  };
  const handleComment = async (text) => {
    if (!user || !active || !text.trim()) return null;
    return createComment({ testimonio_id: active.id, user_name: user.full_name || user.profile_name || 'Usuario', user_email: user.email, text: text.trim(), date: new Date().toISOString() });
  };
  const openForm = () => { if (!user) { toast.error(tx("Inicia sesión para compartir tu testimonio.", "Sign in to share your testimony.")); return; } setShowForm(true); };

  const visible = videos.filter(v => v.aprobado || isAdmin);
  const countFor = (id) => comments.filter(c => c.testimonio_id === id).length;
  const stats = [
    { icon: Video, value: visible.filter(v => v.aprobado).length, label: tx("Videos", "Videos") },
    { icon: Heart, value: visible.reduce((n, v) => n + (v.likes || 0), 0), label: tx("Me gusta", "Likes") },
    { icon: MessageCircle, value: comments.filter(c => visible.some(v => v.id === c.testimonio_id)).length, label: tx("Comentarios", "Comments") },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1"><ConnectStats items={stats} /></div>
        <button type="button" onClick={openForm} className={`${calmPrimary} shrink-0`}><Video size={15} /> {tx("Compartir video", "Share video")}</button>
      </div>
      {loading || !visible.length
        ? <ConnectEmpty loading={loading} icon={Video} title={tx("Testimonios próximamente", "Testimonies coming soon")} />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(v => (
            <VideoTestimonyCard key={v.id} video={v} commentCount={countFor(v.id)} isAdmin={isAdmin} userEmail={user?.email} onOpen={() => setActive(v)} onLike={() => handleLike(v)} onApprove={() => handleApprove(v.id)} onDelete={() => handleDelete(v.id)} />
          ))}</div>}
      {showForm && <VideoTestimonyForm onSave={handleSave} onClose={() => setShowForm(false)} />}
      {active && <VideoTestimonyViewer media={active} comments={comments.filter(c => c.testimonio_id === active.id)} user={user} onComment={handleComment} onClose={() => setActive(null)} />}
    </div>
  );
}