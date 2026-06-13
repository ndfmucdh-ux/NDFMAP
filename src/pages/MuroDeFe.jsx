import { useState, useEffect } from "react";
import { Flame, Plus } from "lucide-react";
import PageHero from "../components/shared/PageHero";
import AnimatedSection from "../components/shared/AnimatedSection";
import Footer from "../components/Footer";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { toast } from "sonner";
import MuroPostCard from "../components/muro/MuroPostCard";
import MuroNewPostModal from "../components/muro/MuroNewPostModal";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";

export default function MuroDeFe() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const all = await base44.entities.Testimonio.list("-created_date", 200);
    setPosts(isAdmin ? all : all.filter(t => t.aprobado));
    setLoading(false);
  };

  const handlePost = async (data) => {
    try {
      await base44.entities.Testimonio.create({
        nombre: user?.full_name || "Anónimo",
        user_email: user?.email || "",
        texto: data.texto,
        categoria: data.categoria,
        image_url: data.image_url || "",
        aprobado: isAdmin,
        likes: 0,
        liked_by: []
      });
      setShowNew(false);
      loadData();
      toast.success("¡Publicado!");
    } catch (e) {
      console.error(e);
      toast.error("Error al publicar. Intenta de nuevo.");
    }
  };

  const handleLike = async (post) => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    const already = (post.liked_by || []).includes(user.email);
    const newLikedBy = already ? post.liked_by.filter(e => e !== user.email) : [...(post.liked_by || []), user.email];
    try {
      await base44.entities.Testimonio.update(post.id, { likes: newLikedBy.length, liked_by: newLikedBy });
      loadData();
    } catch (e) {
      console.error(e);
      toast.error("No se pudo registrar tu reacción.");
    }
  };

  const handleApprove = async (id) => {
    try { await base44.entities.Testimonio.update(id, { aprobado: true }); loadData(); toast.success("Publicación aprobada."); }
    catch (e) { console.error(e); toast.error("No se pudo aprobar."); }
  };
  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar?")) return;
    try { await base44.entities.Testimonio.delete(id); loadData(); toast.success("Publicación eliminada."); }
    catch (e) { console.error(e); toast.error("No se pudo eliminar."); }
  };

  const CATS = ["all", "Agradecimiento", "Sanidad", "Provisión", "Familia", "General"];
  const filtered = filter === "all" ? posts : posts.filter(p => p.categoria === filter);

  return (
    <div className="bg-ndfm-dark min-h-screen flex flex-col">
      <PageHero
        pageId="muro-fe" icon={Flame} tag="MURO DE FE" title="Muro de Fe"
        subtitle="Comparte tu agradecimiento y celebra lo que el Padre hace en tu vida."
        image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80"
        mobileTitle="Muro de Fe"
      />

      <div className="w-full max-w-[700px] mx-auto px-4 md:px-6 pt-8">
        <MinistryDailyQuest
          ministryId="muro-fe"
          questTitle="Agradece Hoy"
          questDescription="Publica un agradecimiento o palabra de fe en el muro"
          xpReward={20}
        />
      </div>
      <div className="flex-1 w-full max-w-[700px] mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex flex-wrap gap-2">
            {CATS.map(c => (
              <button key={c} onClick={() => setFilter(c)}
                className={`px-4 py-2 rounded-full font-sans text-[11px] font-bold border transition-all ${filter === c ? 'bg-ndfm-gold text-ndfm-dark border-ndfm-gold' : 'bg-white/5 text-white/50 border-white/10 hover:border-ndfm-gold/40'}`}>
                {c === "all" ? "Todos" : c}
              </button>
            ))}
          </div>
          <button onClick={() => { if (!user) { base44.auth.redirectToLogin(window.location.href); return; } setShowNew(true); }}
            className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-2.5 rounded-full shadow-gold hover:bg-ndfm-gold-light shrink-0">
            <Plus size={14} /> Publicar
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-ndfm-gold/30 border-t-ndfm-gold rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface border border-white/5 rounded-3xl">
            <Flame size={48} className="text-white/15 mx-auto mb-4" />
            <p className="font-serif text-white/40 text-[18px]">Sé el primero en compartir.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(p => (
              <MuroPostCard key={p.id} post={p} user={user} isAdmin={isAdmin}
                onLike={() => handleLike(p)} onApprove={() => handleApprove(p.id)} onDelete={() => handleDelete(p.id)} />
            ))}
          </div>
        )}
      </div>

      {showNew && <MuroNewPostModal onClose={() => setShowNew(false)} onSubmit={handlePost} />}
      <Footer />
    </div>
  );
}