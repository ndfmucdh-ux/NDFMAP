import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ModalPortal from "@/components/shared/ModalPortal";
import { X, ShoppingBag, Heart, BookOpen, ChevronLeft, ChevronRight, Minus, Plus, Star, CreditCard } from "lucide-react";
import PaymentMethodModal from "./PaymentMethodModal";

export default function ProductQuickView({ product, onClose, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || null);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [showStory, setShowStory] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const hasPaymentLinks = !!(product.tithely_url || product.mercantile_url);

  const images = product.images?.length ? product.images : ["https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800&q=80"];

  return (
    <ModalPortal>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-ndfm-surface border border-white/10 rounded-3xl max-w-[900px] w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image gallery */}
          <div className="relative aspect-square md:aspect-auto md:min-h-[500px] bg-ndfm-dark rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none overflow-hidden">
            <img src={images[imgIdx]} alt={product.name} className="w-full h-full object-cover" />
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx((imgIdx - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white/70 hover:text-white">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setImgIdx((imgIdx + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white/70 hover:text-white">
                  <ChevronRight size={16} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setImgIdx(i)} className={`w-2 h-2 rounded-full transition-all ${i === imgIdx ? "bg-ndfm-gold w-5" : "bg-white/30"}`} />
                  ))}
                </div>
              </>
            )}
            {product.limited_edition && (
              <span className="absolute top-4 left-4 bg-amber-500 text-ndfm-dark font-sans text-[9px] font-black tracking-wider uppercase px-3 py-1.5 rounded-full">Edición Limitada</span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 md:p-8 flex flex-col">
            <button onClick={onClose} className="self-end text-white/30 hover:text-white mb-4"><X size={20} /></button>

            <span className="font-sans text-[9px] font-black tracking-[3px] text-ndfm-gold/60 uppercase mb-2">{product.collection || product.category}</span>
            <h2 className="font-serif font-black text-white text-[24px] leading-tight mb-3">{product.name}</h2>

            <div className="flex items-center gap-3 mb-4">
              <span className="font-sans font-black text-ndfm-gold text-[28px]">${product.price?.toFixed(2)}</span>
              {product.compare_price > product.price && (
                <span className="font-sans text-[14px] text-white/30 line-through">${product.compare_price.toFixed(2)}</span>
              )}
            </div>

            {product.description && <p className="font-sans text-white/50 text-[13px] leading-relaxed mb-5">{product.description}</p>}

            {/* Scripture & Story */}
            {(product.scripture_ref || product.story) && (
              <button onClick={() => setShowStory(!showStory)} className="flex items-center gap-2 bg-ndfm-gold/8 border border-ndfm-gold/15 rounded-xl px-4 py-2.5 mb-5 hover:bg-ndfm-gold/12 transition-colors text-left">
                <BookOpen size={14} className="text-ndfm-gold shrink-0" />
                <span className="font-sans text-[11px] font-bold text-ndfm-gold">
                  {showStory ? "Ocultar" : "Historia y Escritura"}
                  {product.scripture_ref && !showStory && ` — ${product.scripture_ref}`}
                </span>
              </button>
            )}
            {showStory && product.story && (
              <div className="bg-ndfm-gold/5 border border-ndfm-gold/10 rounded-xl p-4 mb-5">
                <p className="font-serif text-white/60 text-[13px] leading-relaxed italic">{product.story}</p>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-5">
                <span className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2 block">Talla</span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(s => (
                    <button key={s} onClick={() => setSelectedSize(s)} className={`px-4 py-2 rounded-lg font-sans text-[12px] font-bold border transition-all ${selectedSize === s ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/60 border-white/10 hover:border-white/30"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-5">
                <span className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2 block">Color</span>

                <div className="flex flex-wrap gap-2">
                  {product.colors.map(c => (
                    <button key={c} onClick={() => setSelectedColor(c)} className={`px-4 py-2 rounded-lg font-sans text-[12px] font-bold border transition-all ${selectedColor === c ? "bg-ndfm-gold text-ndfm-dark border-ndfm-gold" : "bg-white/5 text-white/60 border-white/10 hover:border-white/30"}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty */}
            <div className="flex items-center gap-3 mb-6">
              <span className="font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider">Cant.</span>
              <div className="flex items-center border border-white/10 rounded-lg">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 flex items-center justify-center text-white/50 hover:text-white"><Minus size={14} /></button>
                <span className="w-10 text-center font-sans text-[14px] font-bold text-white">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-9 h-9 flex items-center justify-center text-white/50 hover:text-white"><Plus size={14} /></button>
              </div>
            </div>

            {/* Impact */}
            {product.impact_description && (
              <div className="bg-[#D9B972]/10 border border-[#D9B972]/30 rounded-xl p-3 mb-5 flex items-center gap-2">
                <Star size={14} className="text-emerald-400 shrink-0" />
                <span className="font-sans text-[11px] text-emerald-300/80">{product.impact_description}</span>
              </div>
            )}

            {/* Actions */}
            <div className="mt-auto flex flex-col gap-3">
              <div className="flex gap-3">
                <button
                  onClick={() => onAddToCart?.({ ...product, selectedSize, selectedColor, qty })}
                  className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold hover:bg-ndfm-gold-light text-ndfm-dark font-sans font-black text-[13px] tracking-[1px] py-4 rounded-xl shadow-gold transition-all"
                >
                  <ShoppingBag size={16} /> Añadir al Carrito — ${(product.price * qty).toFixed(2)}
                </button>
              </div>
              {hasPaymentLinks && (
                <button
                  onClick={() => setShowPayment(true)}
                  className="w-full flex items-center justify-center gap-2 border border-[#D9B972] text-[#D9B972] hover:bg-[#D9B972]/10 font-sans font-bold text-[13px] py-3.5 rounded-xl transition-all"
                >
                  <CreditCard size={16} /> Comprar Ahora
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showPayment && (
          <PaymentMethodModal product={product} qty={qty} onClose={() => setShowPayment(false)} />
        )}
      </AnimatePresence>
    </motion.div>
    </ModalPortal>
  );
}