import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const backdrop = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };
const cardDesktop = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", damping: 28, stiffness: 340 } },
  exit: { opacity: 0, y: 20, scale: 0.97, transition: { duration: 0.18 } },
};
const cardMobile = {
  hidden: { opacity: 0, y: "100%" },
  visible: { opacity: 1, y: 0, transition: { type: "spring", damping: 32, stiffness: 320 } },
  exit: { opacity: 0, y: "60%", transition: { duration: 0.2 } },
};

export default function NavModal({ isOpen, onClose, label, items, heroImage }) {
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

  // Lock body scroll on mobile when open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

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
          className="fixed inset-0 z-[100] flex items-start lg:justify-center lg:pt-[90px] bg-[rgba(0,0,0,0.7)] backdrop-blur-sm"
          onClick={onClose}
        >
          {/* Desktop card */}
          <motion.div
            key="nav-modal-card-desktop"
            variants={cardDesktop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="hidden lg:block w-full max-w-[520px] bg-ndfm-surface/95 backdrop-blur-2xl border border-[rgba(209,171,92,0.25)] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden mx-6"
          >
            <ModalContent label={label} items={items} location={location} go={go} onClose={onClose} />
          </motion.div>

          {/* Mobile sheet — slides up from bottom */}
          <motion.div
            key="nav-modal-card-mobile"
            variants={cardMobile}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="lg:hidden absolute bottom-0 left-0 right-0 bg-ndfm-surface border-t border-[rgba(209,171,92,0.25)] rounded-t-[28px] shadow-[0_-20px_60px_rgba(0,0,0,0.6)] overflow-hidden"
            style={{ maxHeight: "85dvh" }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Hero image strip (mobile only) */}
            {heroImage && (
              <div className="relative h-[100px] mx-4 mb-2 rounded-2xl overflow-hidden">
                <img src={heroImage} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: "brightness(0.35) saturate(0.7)" }} />
                <div className="absolute inset-0 bg-gradient-to-t from-ndfm-surface via-transparent to-transparent" />
                <div className="relative z-10 flex items-end h-full p-4">
                  <h2 className="font-serif font-black text-white text-[24px] leading-none">{label}</h2>
                </div>
              </div>
            )}

            <ModalContent label={label} items={items} location={location} go={go} onClose={onClose} hideHeader={!!heroImage} mobile />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ModalContent({ label, items, location, go, onClose, hideHeader, mobile }) {
  return (
    <>
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <h2 className="font-serif font-bold text-white text-[20px]">{label}</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/15 transition-all">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Items */}
      <div className={`p-4 overflow-y-auto ${mobile ? "pb-[calc(env(safe-area-inset-bottom)+80px)]" : ""}`} style={{ maxHeight: mobile ? "calc(85dvh - 120px)" : "60vh" }}>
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
                  className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-[rgba(209,171,92,0.08)] active:bg-[rgba(209,171,92,0.12)] transition-all group"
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
                        className="w-full text-left px-3 py-2 font-sans text-[12px] text-white/50 hover:text-ndfm-gold active:text-ndfm-gold rounded-xl hover:bg-[rgba(209,171,92,0.05)] transition-all flex items-center gap-2"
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
              transition={{ delay: i * 0.02, duration: 0.18 }}
              onClick={() => go(item.href)}
              className={`w-full text-left px-4 py-3 rounded-2xl font-sans text-[14px] transition-all duration-150 flex items-center gap-3 mb-0.5 ${
                active
                  ? "text-ndfm-gold bg-ndfm-gold/10 font-bold border border-ndfm-gold/20"
                  : "text-white/70 hover:text-ndfm-gold hover:bg-[rgba(209,171,92,0.06)] active:bg-[rgba(209,171,92,0.1)] border border-transparent"
              }`}
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${active ? "bg-ndfm-gold shadow-[0_0_8px_rgba(209,171,92,0.5)]" : "bg-white/15"}`} />
              <span className="flex-1">{item.label}</span>
              {!active && <ChevronRight size={14} className="text-white/20" />}
            </motion.button>
          );
        })}
      </div>
    </>
  );
}