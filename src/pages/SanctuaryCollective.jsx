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
import ConnectHero from "@/components/conectar/ConnectHero";
import StoreToolbar from "../components/store/StoreToolbar";
import ProductCard from "../components/store/ProductCard";
import ProductQuickView from "../components/store/ProductQuickView";
import { toast } from "sonner";
import BookShowcase from "../components/books/BookShowcase";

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
    <div className="calm-space bg-calm-bg text-calm-ink min-h-screen">
      <Nav />

      {/* Admin quick link */}
      {isAdmin && (
        <button
          onClick={() => navigate("/admin/tienda")}
          className="fixed top-24 right-4 z-50 flex items-center gap-2 bg-black/70 backdrop-blur-md border border-[#D9B972]/40 px-4 py-2 rounded-full text-[#D9B972] font-sans text-[11px] font-bold hover:bg-ndfm-surface transition-colors"
        >
          <Settings size={14} /> Admin Tienda
        </button>
      )}

      {/* ═══ IMMERSIVE HERO ═══ */}
      <ConnectHero mono pageId="sanctuary-store" tag="FAITH · PURPOSE · BEAUTY" title="Awaken Collective Store"
        subtitle="Donde la fe se encuentra con la belleza. Cada compra apoya al ministerio."
        image="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1600&q=80" />

      {/* ═══ FEATURED ═══ */}
      {featured.length > 0 && (
        <section className="px-4 pt-6 md:px-6">
          <div className="max-w-[1200px] mx-auto">
            <h2 className="mb-3 font-display text-2xl font-medium normal-case tracking-normal text-calm-ink">Destacados</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {featured.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickView} onAddToCart={addToCart} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ BOOKS ═══ */}
<div className="bg-ndfm-deeper mt-6"><BookShowcase accent="gold" /></div>

      {/* ═══ SHOP ALL ═══ */}
      <section ref={shopRef} className="px-4 py-6 md:px-6">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="mb-3 font-display text-2xl font-medium normal-case tracking-normal text-calm-ink">Tienda</h2>
          <StoreToolbar search={search} onSearch={setSearch} category={category} onCategory={setCategory} categories={CATEGORIES} />

          {/* Products grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {[...Array(6)].map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-calm-sand" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-display text-calm-ink text-xl mb-1">No se encontraron productos</p>
              <p className="font-body text-calm-muted text-sm">Intenta con otra categoría o búsqueda</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickView} onAddToCart={addToCart} />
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
                      setPaymentItem({ name: "Carrito", price: cartTotal, qty: 1 });
                      setShowCart(false);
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
          <PaymentMethodModal
            product={paymentItem}
            qty={1}
            cartItems={cart.length > 0 ? cart : undefined}
            onClose={() => setPaymentItem(null)}
          />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}