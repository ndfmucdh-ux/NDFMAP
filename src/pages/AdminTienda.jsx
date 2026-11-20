import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import { isAdminRole } from "@/lib/roles";
import { Plus, Search, Pencil, Trash2, ArrowLeft, Upload, X, Save, Eye, EyeOff, Star, StarOff } from "lucide-react";
import { toast } from "sonner";
import AdminProductForm from "@/components/store/AdminProductForm";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import SelectionSheet from "@/components/ui/SelectionSheet";
import AdminAddButton from "@/components/shared/AdminAddButton";

const CATEGORIES = [
  { key: "all", label: "Todos" },
  { key: "apparel", label: "Ropa" },
  { key: "devotional", label: "Devocionales" },
  { key: "jewelry", label: "Joyería" },
  { key: "books", label: "Libros" },
  { key: "bundles", label: "Paquetes" },
  { key: "art", label: "Arte" },
  { key: "music", label: "Música" },
  { key: "accessories", label: "Accesorios" },
];

export default function AdminTienda() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [editProduct, setEditProduct] = useState(null); // null=closed, {}=new, {id,...}=editing
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    setLoading(true);
    const res = await base44.entities.StoreProduct.list("sort_order", 200);
    setProducts(res);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) load(); else setLoading(false); }, []);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-ndfm-dark flex items-center justify-center">
        <p className="font-sans text-white/50">Acceso de administrador requerido</p>
      </div>
    );
  }

  const q = search.toLowerCase();
  const filtered = products.filter(p => {
    const catMatch = catFilter === "all" || p.category === catFilter;
    const searchMatch = !q || p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
    return catMatch && searchMatch;
  });

  const handleDelete = async (p) => {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;
    setDeleting(p.id);
    try {
      await base44.entities.StoreProduct.delete(p.id);
      setProducts(prev => prev.filter(x => x.id !== p.id));
      toast.success("Producto eliminado");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo eliminar el producto.");
    }
    setDeleting(null);
  };

  const toggleStock = async (p) => {
    try {
      const updated = await base44.entities.StoreProduct.update(p.id, { in_stock: !p.in_stock });
      setProducts(prev => prev.map(x => x.id === p.id ? updated : x));
      toast.success(updated.in_stock ? "En stock" : "Fuera de stock");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo actualizar el stock.");
    }
  };

  const toggleFeatured = async (p) => {
    try {
      const updated = await base44.entities.StoreProduct.update(p.id, { featured: !p.featured });
      setProducts(prev => prev.map(x => x.id === p.id ? updated : x));
      toast.success(updated.featured ? "Destacado" : "No destacado");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo actualizar.");
    }
  };

  const handleSaved = (saved) => {
    if (editProduct?.id) {
      setProducts(prev => prev.map(x => x.id === saved.id ? saved : x));
    } else {
      setProducts(prev => [saved, ...prev]);
    }
    setEditProduct(null);
    toast.success("Producto guardado");
  };

  return (
    <SpaceFrame image="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=70" eyebrow="Administración" eyebrowEn="Administration" title="Administrar Tienda" titleEn="Manage Store"
      description={`${products.length} productos en catálogo`} descriptionEn={`${products.length} products in catalog`}>
      <div className="mx-auto max-w-3xl px-4 pb-10">
        <div className="mb-4 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar productos..." aria-label="Buscar productos"
              className="min-h-11 w-full rounded-full border border-calm-line bg-calm-paper pl-10 pr-4 text-sm text-calm-ink placeholder:text-calm-muted focus:border-[#D9B972] focus:outline-none" />
          </div>
          <SelectionSheet label="Categoría" value={catFilter} onChange={setCatFilter} className="shrink-0"
            options={CATEGORIES.map(c => ({ value: c.key, label: c.label }))}
            triggerClassName={`max-w-[9rem] rounded-full border px-4 text-xs font-semibold ${catFilter === "all" ? "border-calm-line bg-calm-paper text-calm-ink" : "border-[#D9B972] bg-[#D9B972] text-[#1c1a18]"}`} />
          <AdminAddButton label="Nuevo producto" actions={[{ label: "Nuevo producto", onClick: () => setEditProduct({}) }]} />
        </div>

        {/* Products table/grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-white/10 border-t-ndfm-gold rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-ndfm-surface rounded-2xl border border-white/5">
            <p className="font-serif text-white/30 text-[18px] mb-2">No se encontraron productos</p>
            <p className="font-sans text-white/20 text-[12px]">Intenta otra búsqueda o agrega un nuevo producto</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(p => (
              <div key={p.id} className="gold-glow relative flex items-center gap-3 bg-[#0d0c0b] border border-[#D9B972]/30 rounded-2xl p-3 group">
                <img
                  src={p.images?.[0] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=100&q=60"}
                  alt={p.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans font-bold text-white text-[14px] truncate">{p.name}</h3>
                    {p.featured && <Star size={12} className="text-ndfm-gold fill-ndfm-gold shrink-0" />}
                    {p.limited_edition && <span className="text-[8px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-bold shrink-0">LTD</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="font-sans text-[11px] text-ndfm-gold font-bold">${p.price?.toFixed(2)}</span>
                    <span className="font-sans text-[10px] text-white/25 capitalize">{p.category}</span>
                    <span className={`font-sans text-[10px] font-bold ${p.in_stock ? "text-emerald-400" : "text-red-400"}`}>
                      {p.in_stock ? "En stock" : "Agotado"}
                    </span>
                    {p.tithely_url && <span className="font-sans text-[9px] text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">Tithe.ly</span>}
                    {p.mercantile_url && <span className="font-sans text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Mercantile</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => toggleFeatured(p)} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-ndfm-gold transition-colors" title="Destacar">
                    {p.featured ? <StarOff size={15} /> : <Star size={15} />}
                  </button>
                  <button onClick={() => toggleStock(p)} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors" title="Stock">
                    {p.in_stock ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button onClick={() => setEditProduct(p)} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-ndfm-gold transition-colors" title="Editar">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(p)} disabled={deleting === p.id} className="p-2 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors" title="Eliminar">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product form modal */}
      {editProduct !== null && (
        <AdminProductForm
          product={editProduct.id ? editProduct : null}
          onSave={handleSaved}
          onClose={() => setEditProduct(null)}
        />
      )}
    </SpaceFrame>
  );
}