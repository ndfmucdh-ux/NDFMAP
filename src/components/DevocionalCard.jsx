import React from "react";
import { ChevronUp, Edit, Trash2, Share2, BookOpen, Clock, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedIcon from "./AnimatedIcon";
import { toast } from "sonner";
import AwakenWatermark from '@/components/brand/AwakenWatermark';
import { useLanguage } from '@/context/LanguageContext';
import { localizeCategory } from '@/i18n/translations';

const CAT_STYLES = {
  General: { border: "border-ndfm-gold/30", bg: "bg-ndfm-gold/10", text: "text-ndfm-gold", glow: "from-ndfm-gold/15", accent: "#D1AB5C", color: "gold" },
  Fe: { border: "border-amber-500/40", bg: "bg-amber-500/10", text: "text-amber-400", glow: "from-amber-500/20", accent: "#F59E0B", color: "amber" },
  Esperanza: { border: "border-emerald-500/40", bg: "bg-emerald-500/10", text: "text-emerald-400", glow: "from-emerald-500/20", accent: "#10B981", color: "emerald" },
  Liderazgo: { border: "border-ndfm-gold/40", bg: "bg-ndfm-gold/10", text: "text-ndfm-gold", glow: "from-ndfm-gold/20", accent: "#D1AB5C", color: "purple" },
  Matrimonios: { border: "border-rose-400/40", bg: "bg-rose-400/10", text: "text-rose-400", glow: "from-rose-400/20", accent: "#FB7185", color: "rose" },
  "Jóvenes": { border: "border-amber-400/40", bg: "bg-amber-400/10", text: "text-amber-300", glow: "from-amber-400/20", accent: "#FBBF24", color: "orange" },
  "Propósito": { border: "border-ndfm-gold/40", bg: "bg-ndfm-gold/10", text: "text-ndfm-gold-light", glow: "from-ndfm-gold/20", accent: "#F5E0AD", color: "indigo" },
  Sanidad: { border: "border-orange-400/40", bg: "bg-orange-400/10", text: "text-orange-400", glow: "from-orange-400/20", accent: "#FB923C", color: "teal" },
  "In House Ministers": { border: "border-ndfm-gold-deep/40", bg: "bg-ndfm-gold-deep/10", text: "text-ndfm-gold-deep", glow: "from-ndfm-gold-deep/20", accent: "#A6801C", color: "sky" },
};

const CAT_IMAGES = {
  General: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=700&q=80",
  Fe: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=700&q=80",
  Esperanza: "https://images.unsplash.com/photo-1445445290350-18a3b86e0b5a?w=700&q=80",
  Liderazgo: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
  Matrimonios: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80",
  "Jóvenes": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80",
  "Propósito": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=700&q=80",
  Sanidad: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=700&q=80",
  "In House Ministers": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=700&q=80",
};

export default function DevocionalCard({ d, isOpen, onToggle, isAdmin, onEdit, onDelete, children }) {
  const { t, lang } = useLanguage();
  const cat = d.categoria || "General";
  const style = CAT_STYLES[cat] || CAT_STYLES.General;
  const image = d.image_url || CAT_IMAGES[cat] || CAT_IMAGES.General;

  const handleShare = (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/devocionales?id=${d.id}`;
    if (navigator.share) navigator.share({ title: d.title, url });
    else { navigator.clipboard.writeText(url); toast.success(t('devotionals.toasts.linkCopied')); }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      className={`rounded-2xl overflow-hidden transition-all duration-500 group relative ${isOpen ? `${style.border} border-2 shadow-[0_12px_48px_rgba(209,171,92,0.1)]` : "border border-white/[0.06] hover:border-ndfm-gold/20 hover:shadow-[0_8px_40px_rgba(209,171,92,0.06)]"} bg-white/[0.02] backdrop-blur-sm`}
    >
      {/* Animated gold shimmer on hover */}
      <div className="absolute inset-0 z-[1] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute top-0 -left-full w-1/2 h-full bg-gradient-to-r from-transparent via-ndfm-gold/8 to-transparent skew-x-12 group-hover:left-[150%] transition-all duration-1000 ease-out" />
      </div>
      <AwakenWatermark />
      {/* Tile Face */}
      <div role="button" tabIndex={0} aria-label={`${t('devotionals.read')}: ${d.title}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }} className="relative h-[220px] md:h-[280px] overflow-hidden cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage" onClick={onToggle}>
        <img src={image} alt="" className={`w-full h-full object-cover transition-transform duration-700 ${isOpen ? "scale-110" : "group-hover:scale-110"}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/60 to-transparent" />
        {/* Category glow — animated pulse */}
        <div className={`absolute inset-0 bg-gradient-to-tr ${style.glow} to-transparent opacity-30 group-hover:opacity-50 transition-opacity duration-500`} />
        {/* Bottom gold line accent */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-ndfm-gold/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
          <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[9px] font-bold uppercase tracking-[2px] px-4 py-1.5 rounded-full backdrop-blur-md flex items-center gap-1.5`}>
            <Sparkles size={9} /> {localizeCategory(cat, lang)}
          </span>
          <div className="flex gap-2">
            <button onClick={handleShare} aria-label={t('devotionals.shareAria')} className="w-8 h-8 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/60 hover:text-ndfm-gold transition-colors">
              <Share2 size={13} />
            </button>
            {isAdmin && (
              <>
                <button onClick={(e) => { e.stopPropagation(); onEdit(d); }} className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-ndfm-dark hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit size={12} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); onDelete(d.id); }} className="w-8 h-8 bg-red-500/80 rounded-full flex items-center justify-center text-white hover:bg-red-500 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 size={12} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
          <div className="flex items-center gap-2.5 mb-2">
            <AnimatedIcon icon={BookOpen} size={14} containerSize="w-8 h-8" gradient={style.color || "gold"} animate={true} rounded="rounded-lg" />
            {d.versiculo && (
              <p className="font-sans text-[10px] text-ndfm-gold/80 font-bold flex items-center gap-1.5">
                {d.versiculo}
              </p>
            )}
          </div>
          <h3 className="font-serif font-black text-white text-[20px] md:text-[26px] leading-tight drop-shadow-lg group-hover:text-ndfm-gold-light transition-colors duration-300">
            {d.title}
          </h3>
          {d.subtitulo && <p className="font-sans text-[12px] text-white/45 mt-2">{d.subtitulo}</p>}
          <div className="flex items-center gap-3 mt-4">
            {d.fecha && <span className="font-sans text-[10px] text-white/30 flex items-center gap-1"><Clock size={9} /> {d.fecha}</span>}
            {/* Animated CTA button */}
            {!isOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="hidden group-hover:flex items-center gap-1.5 bg-ndfm-gold/90 text-ndfm-dark font-sans text-[10px] font-bold px-3.5 py-1.5 rounded-full shadow-gold"
              >
                <BookOpen size={10} /> {t('devotionals.read')} →
              </motion.span>
            )}
            {isOpen && (
              <div className="w-8 h-8 rounded-full bg-ndfm-gold/20 flex items-center justify-center animate-pulse">
                <ChevronUp size={16} className="text-ndfm-gold" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
            <div className="bg-gradient-to-b from-[#1C1916] to-[#171411] border-t border-ndfm-gold/10">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}