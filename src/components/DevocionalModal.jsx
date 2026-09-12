import { X, Share2, BookOpen, Clock, Sparkles } from "lucide-react";
import DevocionalExpandedContent from "./DevocionalExpandedContent";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/i18n/translations";

const CAT_STYLES = {
  General: { bg: "bg-ndfm-gold/10", text: "text-ndfm-gold", border: "border-ndfm-gold/30" },
  Fe: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/40" },
  Esperanza: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/40" },
  Liderazgo: { bg: "bg-ndfm-gold/10", text: "text-ndfm-gold", border: "border-ndfm-gold/40" },
  Matrimonios: { bg: "bg-rose-400/10", text: "text-rose-400", border: "border-rose-400/40" },
  "Jóvenes": { bg: "bg-amber-400/10", text: "text-amber-300", border: "border-amber-400/40" },
  "Propósito": { bg: "bg-ndfm-gold/10", text: "text-ndfm-gold-light", border: "border-ndfm-gold/40" },
  Sanidad: { bg: "bg-orange-400/10", text: "text-orange-400", border: "border-orange-400/40" },
  "In House Ministers": { bg: "bg-ndfm-gold-deep/10", text: "text-ndfm-gold-deep", border: "border-ndfm-gold-deep/40" },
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

export default function DevocionalModal({ d, onClose, setQrData }) {
  const { t, lang } = useLanguage();
  if (!d) return null;

  const cat = d.categoria || "General";
  const style = CAT_STYLES[cat] || CAT_STYLES.General;
  const image = d.image_url || CAT_IMAGES[cat] || CAT_IMAGES.General;

  const handleShare = () => {
    const url = `${window.location.origin}/devocionales?id=${d.id}`;
    if (navigator.share) navigator.share({ title: d.title, url });
    else { navigator.clipboard.writeText(url); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={d.title} className="fixed inset-0 z-[100] flex items-center justify-center p-3" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" style={{ WebkitBackdropFilter: "blur(40px)" }} />
      <div
        className="relative w-full max-w-[520px] max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
        style={{
          borderRadius: 28,
          background: "linear-gradient(180deg, rgba(42,38,32,0.97) 0%, rgba(24,21,17,0.98) 100%)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
          border: "0.5px solid rgba(209,171,92,0.18)",
        }}
      >
        {/* Hero Image */}
        <div className="shrink-0 relative h-[200px] overflow-hidden" style={{ borderRadius: "28px 28px 0 0" }}>
          <img src={image} alt={d.title} className="w-full h-full object-cover" style={{ filter: "brightness(0.7) saturate(1.3)" }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(24,21,17,0.98)] via-[rgba(24,21,17,0.4)] to-transparent" />

          {/* Category + actions */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <span className={`${style.bg} ${style.text} border ${style.border} font-sans text-[9px] font-bold uppercase tracking-[2px] px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5`}>
              <Sparkles size={9} /> {localizeCategory(cat, lang)}
            </span>
            <div className="flex gap-2">
              <button onClick={handleShare} aria-label={t('devotionals.shareAria')} className="w-8 h-8 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/60 hover:text-ndfm-gold">
                <Share2 size={13} />
              </button>
              <button onClick={onClose} aria-label={t('devotionals.closeAria')} className="w-8 h-8 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/60 hover:text-white">
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
            {d.versiculo && (
              <p className="font-sans text-[10px] text-ndfm-gold/80 font-bold flex items-center gap-1.5 mb-1">
                <BookOpen size={10} /> {d.versiculo}
              </p>
            )}
            <h2 className="font-serif font-black text-white text-[22px] leading-tight">{d.title}</h2>
            {d.subtitulo && <p className="font-sans text-[12px] text-white/45 mt-1">{d.subtitulo}</p>}
            {d.fecha && <span className="font-sans text-[10px] text-white/30 flex items-center gap-1 mt-2"><Clock size={9} /> {d.fecha}</span>}
          </div>
        </div>

        {/* Content */}
        <div lang="es" className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          {lang === 'en' && <p lang="en" className="mx-5 mt-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-sans text-[11px] text-white/60">{t('reading.sourceNotice')}</p>}
          <DevocionalExpandedContent d={d} setQrData={setQrData || (() => {})} />
        </div>
      </div>
    </div>
  );
}