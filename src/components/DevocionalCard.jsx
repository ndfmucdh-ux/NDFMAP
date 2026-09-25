import React from "react";
import { Edit, Trash2, Share2, ArrowUpRight, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import AwakenWatermark from '@/components/brand/AwakenWatermark';
import { useLanguage } from '@/context/LanguageContext';
import { localizeCategory } from '@/i18n/translations';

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
  const image = d.image_url || CAT_IMAGES[cat] || CAT_IMAGES.General;

  const handleShare = (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/devocionales?id=${d.id}`;
    if (navigator.share) navigator.share({ title: d.title, url });
    else { navigator.clipboard.writeText(url); toast.success(t('devotionals.toasts.linkCopied')); }
  };

  // Photo overlay controls use fixed colors so they stay legible in both light and night themes.
  const iconBtn = "flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(20,18,15,0.62)] text-white shadow-sm backdrop-blur transition-colors hover:bg-[rgba(20,18,15,0.82)]";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45 }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-calm-paper text-calm-ink transition-colors ${isOpen ? 'border-calm-sage' : 'border-calm-line hover:border-calm-sage'}`}
    >
      <AwakenWatermark />
      <div role="button" tabIndex={0} aria-label={`${t('devotionals.read')}: ${d.title}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }} onClick={onToggle} className="reading-photo-header relative h-[180px] cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
        <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-calm-ink/50 via-transparent to-transparent" aria-hidden="true" />
        <div className="absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-2">
          <span className="truncate rounded-full bg-[rgba(20,18,15,0.62)] px-2.5 py-1 font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">{localizeCategory(cat, lang)}</span>
          <div className="flex shrink-0 gap-1.5">
            <button onClick={handleShare} aria-label={t('devotionals.shareAria')} className={iconBtn}><Share2 size={14} /></button>
            {isAdmin && (
              <>
                <button onClick={(e) => { e.stopPropagation(); onEdit(d); }} aria-label="Editar" className={iconBtn}><Edit size={13} /></button>
                <button onClick={(e) => { e.stopPropagation(); onDelete(d.id); }} aria-label="Eliminar" className={`${iconBtn} hover:text-red-600`}><Trash2 size={13} /></button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {d.versiculo && <p className="mb-1 line-clamp-1 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-calm-sage">{d.versiculo}</p>}
        <h3 className="font-heading text-xl font-bold leading-snug line-clamp-2">{d.title}</h3>
        {d.subtitulo && <p className="mt-1 line-clamp-2 font-body text-xs leading-relaxed text-calm-muted">{d.subtitulo}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-calm-line pt-3 font-body text-xs">
          {d.fecha ? <span className="inline-flex items-center gap-1.5 text-xs text-calm-muted"><Clock size={12} /> {d.fecha}</span> : <span />}
          <button type="button" onClick={onToggle} className="inline-flex min-h-11 items-center gap-1.5 underline decoration-calm-line underline-offset-4 hover:text-calm-sage">{t('devotionals.read')} <ArrowUpRight size={15} /></button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
            <div className="sanctuary-night border-t border-calm-line bg-calm-bg text-calm-ink">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}