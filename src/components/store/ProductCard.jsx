import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Sparkles, BookOpen, CreditCard } from "lucide-react";
import PaymentMethodModal from "./PaymentMethodModal";

const CATEGORY_LABELS = {
  apparel: "Ropa",
  devotional: "Devocionales",
  jewelry: "Joyería",
  books: "Libros",
  bundles: "Paquetes de Fe",
  art: "Arte Sagrado",
  music: "Música de Adoración",
  accessories: "Accesorios",
};

export default function ProductCard({ product, onQuickView, onAddToCart, delay = 0 }) {
  const [liked, setLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const hasPaymentLinks = !!(product.tithely_url || product.mercantile_url);
  const mainImage = product.images?.[0] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=500&q=80";
  const hasDiscount = product.compare_price && product.compare_price > product.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="group"
    >
      {/* Image container */}
      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-ndfm-surface mb-4 cursor-pointer shadow-lg group-hover:shadow-[0_16px_48px_rgba(0,0,0,0.5)] transition-shadow duration-500" onClick={() => onQuickView?.(product)}>
        <img
          src={mainImage}
          alt={product.name}
          className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setImageLoaded(true)}
        />
        {!imageLoaded && <div className="absolute inset-0 bg-ndfm-surface animate-pulse" />}

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Quick actions */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
          {hasPaymentLinks && (
            <button
              onClick={(e) => { e.stopPropagation(); setShowPayment(true); }}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-[11px] py-2.5 rounded-xl transition-all"
            >
              <CreditCard size={13} /> Comprar Ahora
            </button>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onAddToCart?.(product); }}
              className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-bold text-[11px] py-3 rounded-xl transition-all"
            >
              <ShoppingBag size={14} /> Añadir
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${liked ? "bg-rose-500 text-white" : "bg-white/10 backdrop-blur-sm text-white hover:bg-white/20"}`}
            >
              <Heart size={16} className={liked ? "fill-current" : ""} />
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.limited_edition && (
            <span className="flex items-center gap-1 bg-amber-500/90 text-ndfm-dark font-sans text-[8px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full">
              <Sparkles size={8} /> Limitada
            </span>
          )}
          {hasDiscount && (
            <span className="bg-rose-500 text-white font-sans text-[9px] font-bold px-2.5 py-1 rounded-full">
              -{Math.round((1 - product.price / product.compare_price) * 100)}%
            </span>
          )}
        </div>

        {/* Scripture badge */}
        {product.scripture_ref && (
          <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white/70 font-sans text-[8px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <BookOpen size={8} /> {product.scripture_ref}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-1">
        <span className="font-sans text-[9px] font-bold tracking-[2px] text-ndfm-gold/60 uppercase">
          {CATEGORY_LABELS[product.category] || product.category}
        </span>
        <h3 className="font-serif font-bold text-white text-[15px] mt-1 leading-tight group-hover:text-ndfm-gold transition-colors cursor-pointer" onClick={() => onQuickView?.(product)}>
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mt-2">
          <span className="font-sans font-black text-white text-[16px]">${product.price?.toFixed(2)}</span>
          {hasDiscount && (
            <span className="font-sans text-[12px] text-white/30 line-through">${product.compare_price.toFixed(2)}</span>
          )}
        </div>
        {product.impact_description && (
          <p className="font-sans text-[10px] text-emerald-400/70 mt-1.5 flex items-center gap-1">
            ♥ {product.impact_description}
          </p>
        )}
      </div>
      <AnimatePresence>
        {showPayment && (
          <PaymentMethodModal product={product} qty={1} onClose={() => setShowPayment(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}