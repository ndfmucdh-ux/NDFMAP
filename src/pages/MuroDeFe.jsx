import { useState, useEffect } from "react";
import { Flame, Plus, Heart, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectChips from "@/components/conectar/ConnectChips";
import ConnectStats from "@/components/conectar/ConnectStats";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import MuroPostCard from "@/components/muro/MuroPostCard";
import MuroNewPostModal from "@/components/muro/MuroNewPostModal";
import { calmPrimary } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

const CATS = ["all", "Agradecimiento", "Sanidad", "Provisión", "Familia", "General"];

export default function MuroDeFe() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState("all");

  const loadData = async () => {
    const all = await base44.entities.Testimonio.list("-created_date", 200);
    setPosts(isAdmin ? all : all.filter(t => t.aprobado));
    setLoading(false);
  };
  useEffect(() => { loadData(); }, []);

  const requireUser = () => { if (!user) { base44.auth.redirectToLogin(window.location.href); return false; } return true; };

  const handlePost = async (data) => {
    try {
      await base44.entities.Testimonio.create({ nombre: user?.full_name || "Anónimo", user_email: user?.email || "", texto: data.texto, categoria: data.categoria, image_url: data.image_url || "", aprobado: isAdmin, likes: 0, liked_by: [] });
      setShowNew(false);
      loadData();
      toast.success(isAdmin ? tx("¡Publicado!", "Posted!") : tx("Enviado para revisión.", "Sent for review."));
    } catch (e) { console.error(e); toast.error(tx("Error al publicar.", "Could not post.")); }
  };
  const handleLike = async (post) => {
    if (!requireUser()) return;
    const already = (post.liked_by || []).includes(user.email);
    const likedBy = already ? post.liked_by.filter(e => e !== user.email) : [...(post.liked_by || []), user.email];
    await base44.entities.Testimonio.update(post.id, { likes: likedBy.length, liked_by: likedBy });
    loadData();
  };
  const handleApprove = async (id) => { await base44.entities.Testimonio.update(id, { aprobado: true }); loadData(); };
  const handleDelete = async (id) => { if (!confirm(tx("¿Eliminar?", "Delete?"))) return; await base44.entities.Testimonio.delete(id); loadData(); };

  const filtered = filter === "all" ? posts : posts.filter(p => p.categoria === filter);
  const stats = [
    { icon: Flame, value: posts.filter(p => p.aprobado).length, label: tx("Publicaciones", "Posts") },
    { icon: Heart, value: posts.reduce((n, p) => n + (p.likes || 0), 0), label: tx("Amén recibidos", "Amens given") },
    { icon: MessageCircle, value: new Set(posts.map(p => p.nombre)).size, label: tx("Voces", "Voices") },
  ];

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero pageId="muro-fe" tag={tx("Muro de Fe", "Faith Wall")} title={tx("Muro de Fe", "Faith Wall")}
        subtitle={tx("Comparte tu agradecimiento y celebra lo que el Padre hace en tu vida.", "Share your gratitude and celebrate what the Father is doing in your life.")}
        image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1800&q=80" />
      <main className="mx-auto max-w-3xl space-y-8 px-5 py-12">
        <ConnectStats items={stats} />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <ConnectChips label={tx("Categorías", "Categories")} value={filter} onChange={setFilter} options={CATS.map(c => ({ id: c, label: c === "all" ? tx("Todos", "All") : c }))} />
          <button type="button" onClick={() => requireUser() && setShowNew(true)} className={`${calmPrimary} shrink-0`}><Plus size={15} /> {tx("Publicar", "Post")}</button>
        </div>
        {loading || !filtered.length
          ? <ConnectEmpty loading={loading} icon={Flame} title={tx("Sé el primero en compartir.", "Be the first to share.")} />
          : <div className="space-y-5">{filtered.map(p => <MuroPostCard key={p.id} post={p} user={user} isAdmin={isAdmin} onLike={() => handleLike(p)} onApprove={() => handleApprove(p.id)} onDelete={() => handleDelete(p.id)} />)}</div>}
      </main>
      {showNew && <MuroNewPostModal onClose={() => setShowNew(false)} onSubmit={handlePost} />}
    </SpaceFrame>
  );
}