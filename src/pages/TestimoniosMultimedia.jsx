import { useState, useEffect } from "react";
import { Video, Heart, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectStats from "@/components/conectar/ConnectStats";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import VideoTestimonyCard from "@/components/conectar/VideoTestimonyCard";
import VideoTestimonyForm from "@/components/conectar/VideoTestimonyForm";
import VideoTestimonyViewer from "@/components/conectar/VideoTestimonyViewer";
import { calmHeroGhost } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

export default function TestimoniosMultimedia() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [videos, setVideos] = useState([]);
  const [comments, setComments] = useState([]);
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
    await base44.entities.TestimonioVideo.update(video.id, { likes: (video.likes || 0) + 1 }); loadData();
  };
  const handleComment = async (text) => {
    await base44.entities.TestimonioComentario.create({ testimonio_id: active.id, user_name: user.full_name || user.profile_name || "Usuario", user_email: user.email, text, date: new Date().toISOString() });
    loadData();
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
    <SpaceFrame showHeader={false}>
      <ConnectHero pageId="testimonios-multimedia" tag={tx("Testimonios", "Testimonies")} title={tx("Testimonios Multimedia", "Video Testimonies")}
        subtitle={tx("Historias de impacto, milagros y transformación.", "Stories of impact, miracles, and transformation.")}
        image="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1800&q=80">
        <button type="button" onClick={openForm} className={calmHeroGhost}><Video size={15} /> {tx("Compartir mi testimonio", "Share my testimony")}</button>
      </ConnectHero>
      <main className="mx-auto max-w-6xl space-y-8 px-5 py-12 lg:px-10">
        <ConnectStats items={stats} />
        {loading || !visible.length
          ? <ConnectEmpty loading={loading} icon={Video} title={tx("Aún no hay testimonios multimedia.", "No video testimonies yet.")} />
          : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(v => (
              <VideoTestimonyCard key={v.id} video={v} commentCount={countFor(v.id)} isAdmin={isAdmin} onOpen={() => setActive(v)} onLike={() => handleLike(v)} onApprove={() => handleApprove(v.id)} onDelete={() => handleDelete(v.id)} />
            ))}</div>}
      </main>
      {showForm && <VideoTestimonyForm onSave={handleSave} onClose={() => setShowForm(false)} />}
      {active && <VideoTestimonyViewer media={active} comments={comments.filter(c => c.testimonio_id === active.id)} user={user} onComment={handleComment} onClose={() => setActive(null)} />}
    </SpaceFrame>
  );
}