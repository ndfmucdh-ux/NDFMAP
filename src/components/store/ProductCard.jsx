import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, CreditCard } from "lucide-react";
import PaymentMethodModal from "./PaymentMethodModal";

const CATEGORY_LABELS = {
  apparel: "Ropa", devotional: "Devocionales", jewelry: "Joyería", books: "Libros",
  bundles: "Paquetes de Fe", art: "Arte Sagrado", music: "Música de Adoración", accessories: "Accesorios",
};

/** Veritas product card: dark surface, gold hairline border and glow, price and actions always visible. */
export default function ProductCard({ product, onQuickView, onAddToCart }) {
  const [showPayment, setShowPayment] = useState(false);
  const hasPaymentLinks = !!(product.tithely_url || product.mercantile_url);
  const mainImage = product.images?.[0] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=500&q=80";
  const hasDiscount = product.compare_price && product.compare_price > product.price;

  return (
    <article className="gold-glow flex flex-col overflow-hidden rounded-2xl border border-[#D9B972]/30 bg-[#0d0c0b]">
      <button type="button" onClick={() => onQuickView?.(product)} aria-label={`Ver ${product.name}`} className="relative block aspect-square overflow-hidden bg-[#1a1816]">
        <img src={mainImage} alt="" loading="lazy" className="h-full w-full object-cover" />
        {(product.limited_edition || hasDiscount) && (
          <span className="absolute left-2 top-2 rounded-full border border-[#D9B972]/50 bg-black/70 px-2 py-0.5 font-body text-[9px] font-semibold uppercase tracking-wider text-[#D9B972]">
            {hasDiscount ? `-${Math.round((1 - product.price / product.compare_price) * 100)}%` : "Limitada"}
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col p-3">
        <span className="font-body text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D9B972]">{CATEGORY_LABELS[product.category] || product.category}</span>
        <h3 className="mt-0.5 line-clamp-2 font-display text-[15px] font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{product.name}</h3>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-body text-[15px] font-bold text-[#FAF5EB]">${product.price?.toFixed(2)}</span>
          {hasDiscount && <span className="font-body text-[11px] text-[#E8E0D0]/50 line-through">${product.compare_price.toFixed(2)}</span>}
        </div>
        <div className="mt-auto flex gap-1.5 pt-3">
          <button onClick={() => onAddToCart?.(product)} aria-label={`Añadir ${product.name} al carrito`}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-full bg-[#D9B972] font-body text-xs font-semibold text-[#1c1a18]">
            <Plus size={14} /> Añadir
          </button>
          {hasPaymentLinks && (
            <button onClick={() => setShowPayment(true)} aria-label={`Comprar ${product.name} ahora`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D9B972]/60 text-[#D9B972]">
              <CreditCard size={15} />
            </button>
          )}
        </div>
      </div>
      <AnimatePresence>
        {showPayment && <PaymentMethodModal product={product} qty={1} onClose={() => setShowPayment(false)} />}
      </AnimatePresence>
    </article>
  );
}