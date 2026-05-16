import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const backdrop = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };
const card = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", damping: 28, stiffness: 340 } },
  exit: { opacity: 0, y: 20, scale: 0.97, transition: { duration: 0.18 } },
};

export default function NavModal({ isOpen, onClose, label, items }) {
  const navigate = useNavigate();
  const location = useLocation();

  const go = (href) => {
    onClose();
    navigate(href);
    window.scrollTo({ top: 0 });
  };

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  if (!isOpen || !items) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="nav-modal-backdrop"
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[90px] px-6 bg-[rgba(0,0,0,0.7)] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            key="nav-modal-card"
            variants={card}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] bg-ndfm-surface/95 backdrop-blur-2xl border border-[rgba(209,171,92,0.25)] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
              <h2 className="font-serif font-bold text-white text-[20px]">{label}</h2>
              <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/15 transition-all">
                <X size={16} />
              </button>
            </div>

            {/* Items */}
            <div className="p-4 max-h-[60vh] overflow-y-auto">
              {items.map((item, i) => {
                if (item.type === "section") {
                  return (
                    <div key={item.label} className="px-2 pt-4 pb-1.5 first:pt-1">
                      <p className="font-sans text-[9px] font-bold text-ndfm-gold/50 uppercase tracking-[2.5px]">{item.label}</p>
                    </div>
                  );
                }

                if (item.type === "pill") {
                  return (
                    <div key={item.label} className="mb-2">
                      <button
                        onClick={() => go(item.href)}
                        className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-[rgba(209,171,92,0.08)] transition-all group"
                      >
                        <img src={item.image} alt={item.label} className="w-14 h-14 rounded-xl object-cover object-top border border-ndfm-gold/30 shadow-lg shrink-0" />
                        <div className="text-left flex-1">
                          <span className="font-sans text-[14px] font-bold text-ndfm-gold group-hover:text-ndfm-gold-light transition-colors block">{item.label}</span>
                          <span className="font-sans text-[11px] text-white/35">Ver hub completo →</span>
                        </div>
                      </button>
                      {item.sub && (
                        <div className="ml-[72px] space-y-0.5">
                          {item.sub.map((s) => (
                            <button
                              key={s.label}
                              onClick={() => go(s.href)}
                              className="w-full text-left px-3 py-2 font-sans text-[12px] text-white/50 hover:text-ndfm-gold rounded-xl hover:bg-[rgba(209,171,92,0.05)] transition-all flex items-center gap-2"
                            >
                              <span className="w-1 h-1 rounded-full bg-ndfm-gold/30" />
                              {s.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                const active = location.pathname === item.href;
                return (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.025, duration: 0.2 }}
                    onClick={() => go(item.href)}
                    className={`w-full text-left px-4 py-3 rounded-2xl font-sans text-[14px] transition-all duration-150 flex items-center gap-3 mb-0.5 ${
                      active
                        ? "text-ndfm-gold bg-ndfm-gold/10 font-bold border border-ndfm-gold/20"
                        : "text-white/70 hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.06)] border border-transparent"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${active ? "bg-ndfm-gold shadow-[0_0_8px_rgba(209,171,92,0.5)]" : "bg-white/15"}`} />
                    {item.label}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}