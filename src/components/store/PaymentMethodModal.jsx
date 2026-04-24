import { useState } from "react";
import { motion } from "framer-motion";
import { X, ExternalLink, CreditCard, Shield, ShoppingBag, Loader2, Wallet } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PaymentMethodModal({ product, qty = 1, onClose, cartItems }) {
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const total = cartItems
    ? cartItems.reduce((sum, i) => sum + (i.price * (i.qty || 1)), 0).toFixed(2)
    : (product.price * qty).toFixed(2);

  const openLink = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
    onClose();
  };

  const handleSecureCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const items = cartItems
        ? cartItems.map(i => ({ name: i.name, quantity: i.qty || 1, price: i.price }))
        : [{ name: product.name, quantity: qty, price: product.price }];
      const res = await base44.functions.invoke("createCheckout", { items, type: "store" });
      if (res.data?.redirectUrl) {
        window.location.href = res.data.redirectUrl;
      }
    } catch (e) {
      console.error("Checkout error:", e);
      alert("Error al procesar el pago. Intenta con otro método.");
    }
    setCheckoutLoading(false);
  };

  const TITHELY_URL = product?.tithely_url || "https://give.tithe.ly/?formId=cad441dc-fe65-4b80-a519-3404ff3a70ec";
  const MERCANTILE_URL = product?.mercantile_url || "https://app.autobooks.co/pay/nacion-de-fe-una-casa-de-hijos";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl max-w-[400px] w-full p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-white text-[20px]">Método de Pago</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X size={20} /></button>
        </div>

        {/* Product summary */}
        <div className="flex items-center gap-3 bg-black/20 rounded-xl p-3 mb-6">
          {cartItems ? (
            <div className="w-14 h-14 rounded-lg bg-ndfm-gold/10 flex items-center justify-center shrink-0">
              <ShoppingBag size={22} className="text-ndfm-gold" />
            </div>
          ) : (
            <img
              src={product?.images?.[0] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=100&q=60"}
              alt={product?.name}
              className="w-14 h-14 rounded-lg object-cover shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-sans font-bold text-white text-[13px] truncate">
              {cartItems ? `${cartItems.length} artículo${cartItems.length > 1 ? "s" : ""}` : product?.name}
            </h4>
            {!cartItems && <p className="font-sans text-white/40 text-[11px]">Qty: {qty}</p>}
          </div>
          <span className="font-sans font-black text-ndfm-gold text-[18px]">${total}</span>
        </div>

        <p className="font-sans text-white/40 text-[12px] text-center mb-5">Elige cómo deseas completar tu compra:</p>

        <div className="space-y-3">
          {/* Base44 Payments — secure card checkout */}
          <button
            onClick={handleSecureCheckout}
            disabled={checkoutLoading}
            className="w-full flex items-center gap-4 bg-gradient-to-r from-ndfm-gold/15 to-amber-500/10 hover:from-ndfm-gold/25 hover:to-amber-500/15 border border-ndfm-gold/30 hover:border-ndfm-gold/60 rounded-2xl p-4 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-ndfm-gold/20 flex items-center justify-center shrink-0">
              {checkoutLoading ? <Loader2 size={22} className="text-ndfm-gold animate-spin" /> : <Wallet size={22} className="text-ndfm-gold" />}
            </div>
            <div className="flex-1 text-left">
              <span className="font-sans font-bold text-white text-[14px] group-hover:text-ndfm-gold transition-colors">Pago Seguro</span>
              <p className="font-sans text-white/35 text-[11px]">Tarjeta de crédito/débito · Checkout seguro</p>
            </div>
            <Shield size={16} className="text-ndfm-gold/40 group-hover:text-ndfm-gold transition-colors shrink-0" />
          </button>

          {/* Tithe.ly — always visible */}
          <button
            onClick={() => openLink(TITHELY_URL)}
            className="w-full flex items-center gap-4 bg-[#1a1a2e] hover:bg-[#222240] border border-[#4a3fdb]/30 hover:border-[#4a3fdb]/60 rounded-2xl p-4 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#4a3fdb]/20 flex items-center justify-center shrink-0">
              <CreditCard size={22} className="text-[#6c63ff]" />
            </div>
            <div className="flex-1 text-left">
              <span className="font-sans font-bold text-white text-[14px] group-hover:text-[#8b83ff] transition-colors">Tithe.ly</span>
              <p className="font-sans text-white/35 text-[11px]">Pago seguro con tarjeta vía Tithe.ly</p>
            </div>
            <ExternalLink size={16} className="text-white/20 group-hover:text-[#6c63ff] transition-colors shrink-0" />
          </button>

          {/* Mercantile — always visible */}
          <button
            onClick={() => openLink(MERCANTILE_URL)}
            className="w-full flex items-center gap-4 bg-[#1a2e1a] hover:bg-[#224022] border border-emerald-500/20 hover:border-emerald-500/50 rounded-2xl p-4 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0 overflow-hidden p-1">
              <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b97d02512_uuid873CAAE0-C908-4CAA-8513-11EA4C50DBF9code001library1type1mode1loctruecaptrue.jpeg" alt="Mercantile" className="w-full h-full object-contain" />
            </div>
            <div className="flex-1 text-left">
              <span className="font-sans font-bold text-white text-[14px] group-hover:text-emerald-300 transition-colors">Mercantile Bank</span>
              <p className="font-sans text-white/35 text-[11px]">Procesar pago vía Mercantile</p>
            </div>
            <ExternalLink size={16} className="text-white/20 group-hover:text-emerald-400 transition-colors shrink-0" />
          </button>
        </div>

        <p className="text-center font-sans text-[9px] text-white/20 mt-5 flex items-center justify-center gap-1">
          <Shield size={9} /> Transacciones seguras · Toda compra apoya el ministerio
        </p>
      </motion.div>
    </motion.div>
  );
}