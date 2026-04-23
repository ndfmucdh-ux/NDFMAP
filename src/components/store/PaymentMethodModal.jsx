import { motion } from "framer-motion";
import { X, ExternalLink, CreditCard, Shield } from "lucide-react";

export default function PaymentMethodModal({ product, qty = 1, onClose }) {
  const total = (product.price * qty).toFixed(2);
  const hasTithely = !!product.tithely_url;
  const hasMercantile = !!product.mercantile_url;
  const hasAny = hasTithely || hasMercantile;

  const openLink = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
    onClose();
  };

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
          <img
            src={product.images?.[0] || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=100&q=60"}
            alt={product.name}
            className="w-14 h-14 rounded-lg object-cover shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-sans font-bold text-white text-[13px] truncate">{product.name}</h4>
            <p className="font-sans text-white/40 text-[11px]">Qty: {qty}</p>
          </div>
          <span className="font-sans font-black text-ndfm-gold text-[18px]">${total}</span>
        </div>

        <p className="font-sans text-white/40 text-[12px] text-center mb-5">Elige cómo deseas completar tu compra:</p>

        <div className="space-y-3">
          {hasTithely && (
            <button
              onClick={() => openLink(product.tithely_url)}
              className="w-full flex items-center gap-4 bg-[#1a1a2e] hover:bg-[#222240] border border-[#4a3fdb]/30 hover:border-[#4a3fdb]/60 rounded-2xl p-4 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#4a3fdb]/20 flex items-center justify-center shrink-0">
                <CreditCard size={22} className="text-[#6c63ff]" />
              </div>
              <div className="flex-1 text-left">
                <span className="font-sans font-bold text-white text-[14px] group-hover:text-[#8b83ff] transition-colors">Tithe.ly</span>
                <p className="font-sans text-white/35 text-[11px]">Pago seguro con tarjeta de crédito/débito</p>
              </div>
              <ExternalLink size={16} className="text-white/20 group-hover:text-[#6c63ff] transition-colors shrink-0" />
            </button>
          )}

          {hasMercantile && (
            <button
              onClick={() => openLink(product.mercantile_url)}
              className="w-full flex items-center gap-4 bg-[#1a2e1a] hover:bg-[#224022] border border-emerald-500/20 hover:border-emerald-500/50 rounded-2xl p-4 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
                <Shield size={22} className="text-emerald-400" />
              </div>
              <div className="flex-1 text-left">
                <span className="font-sans font-bold text-white text-[14px] group-hover:text-emerald-300 transition-colors">Mercantile</span>
                <p className="font-sans text-white/35 text-[11px]">Procesar pago vía Mercantile</p>
              </div>
              <ExternalLink size={16} className="text-white/20 group-hover:text-emerald-400 transition-colors shrink-0" />
            </button>
          )}
        </div>

        {!hasAny && (
          <div className="text-center py-6">
            <p className="font-sans text-white/40 text-[13px]">Este producto aún no tiene enlaces de pago configurados.</p>
            <p className="font-sans text-white/25 text-[11px] mt-1">Contacta al administrador para más información.</p>
          </div>
        )}

        <p className="text-center font-sans text-[9px] text-white/20 mt-5 flex items-center justify-center gap-1">
          <Shield size={9} /> Transacciones seguras · Toda compra apoya el ministerio
        </p>
      </motion.div>
    </motion.div>
  );
}