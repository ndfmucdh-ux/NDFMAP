import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Filter, ShoppingBag, X, ArrowLeft, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isAdminRole } from "@/lib/roles";
import PaymentMethodModal from "../components/store/PaymentMethodModal";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import StoreHero from "../components/store/StoreHero";
import ProductCard from "../components/store/ProductCard";
import ProductQuickView from "../components/store/ProductQuickView";
import StoreCollections from "../components/store/StoreCollections";
import StoreImpactBar from "../components/store/StoreImpactBar";
import { toast } from "sonner";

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

export default function SanctuaryCollective() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [quickView, setQuickView] = useState(null);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [paymentItem, setPaymentItem] = useState(null);
  const shopRef = useRef(null);

  useEffect(() => {
    base44.entities.StoreProduct.list("sort_order", 100).then(res => {
      setProducts(res.filter(p => p.in_stock !== false));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const q = search.toLowerCase();
  const filtered = products.filter(p => {
    const catMatch = category === "all" || p.category === category;
    const searchMatch = !q || p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q) || p.tags?.some(t => t.toLowerCase().includes(q));
    return catMatch && searchMatch;
  });

  const featured = products.filter(p => p.featured);

  const addToCart = (item) => {
    setCart(prev => [...prev, { ...item, cartId: Date.now() }]);
    toast.success(`${item.name} añadido al carrito`);
    setQuickView(null);
  };

  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(i => i.cartId !== cartId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);

  const scrollToShop = () => {
    shopRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-ndfm-dark min-h-screen">
      <Nav />

      {/* Admin quick link */}
      {isAdmin && (
        <button
          onClick={() => navigate("/admin/tienda")}
          className="fixed top-24 right-4 z-50 flex items-center gap-2 bg-ndfm-surface/80 backdrop-blur-md border border-ndfm-gold/20 px-4 py-2 rounded-full text-ndfm-gold font-sans text-[11px] font-bold hover:bg-ndfm-surface transition-colors"
        >
          <Settings size={14} /> Admin Tienda
        </button>
      )}

      {/* ═══ IMMERSIVE HERO ═══ */}
      <StoreHero onExplore={scrollToShop} />

      {/* ═══ IMPACT BAR ═══ */}
      <StoreImpactBar />

      {/* ═══ COLLECTIONS ═══ */}
      <StoreCollections onSelectCollection={(id) => { setCategory("all"); scrollToShop(); }} />

      {/* ═══ FEATURED ═══ */}
      {featured.length > 0 && (
        <section className="py-20 px-4 md:px-6 bg-ndfm-deeper">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-12">
              <span className="font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/60 uppercase mb-3 block">SELECCIÓN ESPECIAL</span>
              <h2 className="font-serif font-black text-white text-[28px] md:text-[40px]">Destacados</h2>
              <div className="w-12 h-[2px] bg-ndfm-gold/40 mx-auto mt-4" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} product={p} delay={i * 0.1} onQuickView={setQuickView} onAddToCart={addToCart} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ SHOP ALL ═══ */}
      <section ref={shopRef} className="py-20 px-4 md:px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-10">
            <span className="font-sans text-[9px] font-black tracking-[6px] text-ndfm-gold/60 uppercase mb-3 block">LA COLECCIÓN</span>
            <h2 className="font-serif font-black text-white text-[28px] md:text-[40px]">Tienda Completa</h2>
            <div className="w-12 h-[2px] bg-ndfm-gold/40 mx-auto mt-4" />
          </div>

          {/* Search + Filters */}
          <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
            <div className="relative flex-1 w-full">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar productos..."
                className="w-full pl-10 pr-4 py-3 font-sans text-[13px] text-white bg-ndfm-surface border border-white/8 rounded-xl focus:border-ndfm-gold/40 outline-none transition-colors"
              />
            </div>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
            {CATEGORIES.map(c => (
              <button
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={`shrink-0 px-5 py-2.5 rounded-full font-sans text-[11px] font-bold border transition-all ${
                  category === c.key
                    ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold shadow-gold"
                    : "bg-white/[0.03] border-white/8 text-white/40 hover:text-white/60 hover:border-white/15"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Products grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-ndfm-surface rounded-2xl mb-4" />
                  <div className="h-3 bg-ndfm-surface rounded w-1/3 mb-2" />
                  <div className="h-4 bg-ndfm-surface rounded w-2/3 mb-2" />
                  <div className="h-4 bg-ndfm-surface rounded w-1/4" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-serif text-white/30 text-[18px] mb-2">No se encontraron productos</p>
              <p className="font-sans text-white/20 text-[13px]">Intenta con otra categoría o búsqueda</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filtered.map((p, i) => (
                <ProductCard key={p.id} product={p} delay={i * 0.05} onQuickView={setQuickView} onAddToCart={addToCart} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ FLOATING CART BUTTON ═══ */}
      {cart.length > 0 && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setShowCart(true)}
          className="fixed bottom-24 left-4 lg:bottom-8 lg:left-8 z-[95] w-16 h-16 bg-gradient-to-br from-ndfm-gold to-amber-600 rounded-full flex items-center justify-center shadow-gold-lg hover:scale-110 active:scale-95 transition-transform"
        >
          <ShoppingBag size={22} className="text-ndfm-dark" />
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-rose-500 text-white rounded-full text-[11px] font-black flex items-center justify-center shadow-lg animate-pulse">{cart.length}</span>
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-ndfm-dark/80 backdrop-blur-sm text-ndfm-gold font-sans text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap border border-ndfm-gold/30">${cartTotal.toFixed(2)}</span>
        </motion.button>
      )}

      {/* ═══ CART DRAWER ═══ */}
      <AnimatePresence>
        {showCart && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm" onClick={() => setShowCart(false)}>
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="absolute right-0 top-0 bottom-0 w-full max-w-[420px] bg-ndfm-surface border-l border-white/10 p-6 overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-serif font-bold text-white text-[20px]">Tu Carrito ({cart.length})</h3>
                <button onClick={() => setShowCart(false)} className="text-white/40 hover:text-white"><X size={20} /></button>
              </div>

              {cart.length === 0 ? (
                <p className="text-center text-white/30 font-sans text-[13px] py-10">Tu carrito está vacío</p>
              ) : (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={item.cartId} className="flex gap-3 bg-black/20 rounded-xl p-3">
                      <img src={item.images?.[0] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=100&q=60"} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-sans font-bold text-white text-[13px] truncate">{item.name}</h4>
                        <p className="font-sans text-white/40 text-[11px]">
                          {item.selectedSize && `Size: ${item.selectedSize}`} {item.selectedColor && `· ${item.selectedColor}`} · Qty: {item.qty || 1}
                        </p>
                        <span className="font-sans font-bold text-ndfm-gold text-[14px]">${(item.price * (item.qty || 1)).toFixed(2)}</span>
                      </div>
                      <button onClick={() => removeFromCart(item.cartId)} className="text-white/20 hover:text-red-400 self-start"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              )}

              {cart.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="flex justify-between mb-4">
                    <span className="font-sans text-white/50 text-[14px]">Subtotal</span>
                    <span className="font-sans font-black text-white text-[18px]">${cartTotal.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => {
                      // Find first cart item with payment links
                      const withLinks = cart.find(i => i.tithely_url || i.mercantile_url);
                      if (withLinks) {
                        setPaymentItem({ ...withLinks, price: cartTotal, qty: 1 });
                      } else {
                        toast("No hay enlaces de pago configurados. Contacta al administrador.");
                      }
                    }}
                    className="w-full bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[13px] tracking-[1px] py-4 rounded-xl shadow-gold transition-all"
                  >
                    Proceder al Pago
                  </button>
                  <p className="text-center font-sans text-[10px] text-white/25 mt-3">Cada compra apoya al ministerio</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ QUICK VIEW ═══ */}
      <AnimatePresence>
        {quickView && (
          <ProductQuickView product={quickView} onClose={() => setQuickView(null)} onAddToCart={addToCart} />
        )}
      </AnimatePresence>

      {/* ═══ PAYMENT METHOD MODAL ═══ */}
      <AnimatePresence>
        {paymentItem && (
          <PaymentMethodModal product={paymentItem} qty={1} onClose={() => setPaymentItem(null)} />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}