import React from "react";
import { Edit, Trash2, Share2, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from '@/context/LanguageContext';
import { localizeCategory } from '@/i18n/translations';
import useLongPressReveal from '@/hooks/useLongPressReveal';

const CAT_IMAGES = {
  General: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&q=70",
  Fe: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=400&q=70",
  Esperanza: "https://images.unsplash.com/photo-1445445290350-18a3b86e0b5a?w=400&q=70",
  Liderazgo: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=70",
  Matrimonios: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=70",
  "Jóvenes": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=70",
  "Propósito": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=400&q=70",
  Sanidad: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=400&q=70",
  "In House Ministers": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=70",
};

/** Compact Veritas-style devotional row: black-and-white thumbnail, title, verse, date. Admin tools appear on long-press. */
export default function DevocionalCard({ d, isOpen, onToggle, isAdmin, onEdit, onDelete, children }) {
  const { t, lang } = useLanguage();
  const tools = useLongPressReveal(isAdmin);
  const cat = d.categoria || "General";
  const image = d.image_url || CAT_IMAGES[cat] || CAT_IMAGES.General;

  const handleShare = (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/devocionales?id=${d.id}`;
    if (navigator.share) navigator.share({ title: d.title, url });
    else { navigator.clipboard.writeText(url); toast.success(t('devotionals.toasts.linkCopied')); }
  };
  const tool = "flex h-9 w-9 items-center justify-center rounded-full text-calm-muted hover:text-[#D9B972]";

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.3 }}
      className={`gold-glow relative overflow-hidden rounded-2xl border bg-calm-paper text-calm-ink ${isOpen ? 'border-[#D9B972]/60' : 'border-calm-line'}`}
    >
      <div {...tools.bind} role="button" tabIndex={0} aria-label={`${t('devotionals.read')}: ${d.title}`}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
        onClick={() => { if (!tools.consumed()) onToggle(); }}
        className="flex cursor-pointer items-center gap-3 p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D9B972]">
        <img src={image} alt="" loading="lazy" draggable={false} className="h-16 w-16 shrink-0 rounded-xl object-cover [filter:grayscale(1)_contrast(1.1)_brightness(0.85)]" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B972]">{localizeCategory(cat, lang)}{d.fecha ? ` · ${d.fecha}` : ''}</p>
          <h3 className="mt-0.5 font-display text-lg font-medium normal-case leading-tight tracking-normal line-clamp-2">{d.title}</h3>
          {d.versiculo && <p className="mt-0.5 line-clamp-1 font-body text-xs text-calm-muted">{d.versiculo}</p>}
        </div>
        <ChevronRight size={18} className={`shrink-0 text-[#D9B972] transition-transform ${isOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
      </div>
      {tools.show && (
        <div className="flex justify-end gap-1 border-t border-calm-line px-3 py-1">
          <button onClick={handleShare} aria-label={t('devotionals.shareAria')} className={tool}><Share2 size={15} /></button>
          <button onClick={(e) => { e.stopPropagation(); tools.hide(); onEdit(d); }} aria-label="Editar" className={tool}><Edit size={15} /></button>
          <button onClick={(e) => { e.stopPropagation(); tools.hide(); onDelete(d.id); }} aria-label="Eliminar" className={`${tool} hover:!text-red-600`}><Trash2 size={15} /></button>
        </div>
      )}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }}>
            <div className="sanctuary-night border-t border-calm-line bg-calm-bg text-calm-ink">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}