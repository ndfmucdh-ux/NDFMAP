import { useState, useEffect } from "react";
import { Newspaper, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import PullToRefresh from "@/components/PullToRefresh";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import ConnectHero from "@/components/conectar/ConnectHero";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import ConnectChips from "@/components/conectar/ConnectChips";
import NewsCard from "@/components/conectar/NewsCard";
import NewsReader from "@/components/conectar/NewsReader";
import NewsForm from "@/components/conectar/NewsForm";
import { calmHeroGhost } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

const EMPTY = { title: "", category: "General", excerpt: "", content: "", date: "", image_url: "" };

export default function Noticias() {
  const { user } = useAuth();
  const tx = useTx();
  const isAdmin = isAdminRole(user);
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [reading, setReading] = useState(null);
  const [category, setCategory] = useState("all");

  const loadData = async () => {
    setNoticias(await base44.entities.Noticia.list("-created_date", 50).catch(() => []));
    setLoading(false);
  };
  useEffect(() => { loadData(); }, []);

  const handleSave = async (form) => {
    try {
      if (form.id) await base44.entities.Noticia.update(form.id, form);
      else await base44.entities.Noticia.create(form);
      setEditing(null); loadData();
      toast.success(form.id ? tx("Noticia actualizada.", "Article updated.") : tx("Noticia publicada.", "Article published."));
    } catch (e) { console.error(e); toast.error(tx("Error al guardar la noticia.", "Could not save the article.")); }
  };
  const handleDelete = async (id) => {
    if (!confirm(tx("¿Eliminar esta noticia?", "Delete this article?"))) return;
    await base44.entities.Noticia.delete(id); loadData();
  };

  const categories = ["all", ...new Set(noticias.map(n => n.category).filter(Boolean))];
  const list = category === "all" ? noticias : noticias.filter(n => n.category === category);
  const [featured, ...rest] = list;
  const cardProps = (n) => ({ item: n, isAdmin, onRead: () => setReading(n), onEdit: () => setEditing({ ...n }), onDelete: () => handleDelete(n.id) });

  return (
    <SpaceFrame showHeader={false}>
      <ConnectHero pageId="noticias-anuncios" tag={tx("Actualidad", "Latest")} title={tx("Noticias y Anuncios", "News & Announcements")}
        subtitle={tx("Lo último que está sucediendo en nuestra comunidad y en la obra del Padre.", "The latest from our community and the work of the Father.")}
        image="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1800&q=80">
        {isAdmin && <button type="button" onClick={() => setEditing({ ...EMPTY })} className={calmHeroGhost}><Plus size={15} /> {tx("Redactar noticia", "Write article")}</button>}
      </ConnectHero>
      <PullToRefresh onRefresh={loadData}>
        <main className="mx-auto max-w-6xl space-y-8 px-5 py-12 lg:px-10">
          {categories.length > 2 && <ConnectChips label={tx("Categorías", "Categories")} value={category} onChange={setCategory} options={categories.map(c => ({ id: c, label: c === "all" ? tx("Todas", "All") : c }))} />}
          {loading || !featured
            ? <ConnectEmpty loading={loading} icon={Newspaper} title={tx("No hay noticias por ahora.", "No news right now.")} />
            : <>
                <NewsCard featured {...cardProps(featured)} />
                {rest.length > 0 && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.map(n => <NewsCard key={n.id} {...cardProps(n)} />)}</div>}
              </>}
        </main>
      </PullToRefresh>
      {reading && <NewsReader article={reading} onClose={() => setReading(null)} />}
      {editing && <NewsForm initial={editing} onSave={handleSave} onClose={() => setEditing(null)} />}
    </SpaceFrame>
  );
}