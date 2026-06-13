import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import { isAdminRole } from "@/lib/roles";
import { Plus, Search, Pencil, Trash2, ArrowLeft, Upload, X, Save, Eye, EyeOff, Star, StarOff } from "lucide-react";
import { toast } from "sonner";
import AdminProductForm from "@/components/store/AdminProductForm";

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
    <div className="min-h-screen bg-ndfm-dark p-4 sm:p-8">
      <div className="max-w-[1100px] mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="text-white/40 hover:text-ndfm-gold"><ArrowLeft size={20} /></button>
          <div className="flex-1">
            <h1 className="font-serif font-bold text-white text-[24px] sm:text-[32px]">Administrar Tienda</h1>
            <p className="font-sans text-white/40 text-[12px]">{products.length} productos en catálogo</p>
          </div>
          <button
            onClick={() => setEditProduct({})}
            className="flex items-center gap-2 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[12px] px-5 py-3 rounded-xl shadow-gold hover:bg-ndfm-gold-light transition-all"
          >
            <Plus size={14} /> Nuevo Producto
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar productos..."
              className="w-full pl-9 pr-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold/40 outline-none"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {CATEGORIES.map(c => (
              <button
                key={c.key}
                onClick={() => setCatFilter(c.key)}
                className={`shrink-0 px-4 py-2.5 rounded-xl font-sans text-[11px] font-bold border transition-all ${
                  catFilter === c.key
                    ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold"
                    : "bg-white/5 border-white/10 text-white/40 hover:text-white/60"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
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
              <div key={p.id} className="flex items-center gap-4 bg-ndfm-surface border border-white/5 rounded-2xl p-3 hover:border-white/10 transition-colors group">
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
    </div>
  );
}