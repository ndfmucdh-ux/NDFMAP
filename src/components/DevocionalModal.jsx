import { X, Share2, BookOpen, Clock } from "lucide-react";
import DevocionalExpandedContent from "./DevocionalExpandedContent";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/i18n/translations";
import ModalPortal from "@/components/shared/ModalPortal";

const CAT_IMAGES = {
  General: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
  Fe: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1200&q=80",
  Esperanza: "https://images.unsplash.com/photo-1445445290350-18a3b86e0b5a?w=1200&q=80",
  Liderazgo: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1200&q=80",
  Matrimonios: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1200&q=80",
  "Jóvenes": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80",
  "Propósito": "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&q=80",
  Sanidad: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=1200&q=80",
  "In House Ministers": "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=1200&q=80",
};

export default function DevocionalModal({ d, onClose, setQrData }) {
  const { t, lang } = useLanguage();
  if (!d) return null;

  const cat = d.categoria || "General";
  const image = d.image_url || CAT_IMAGES[cat] || CAT_IMAGES.General;

  const handleShare = () => {
    const url = `${window.location.origin}/devocionales?id=${d.id}`;
    if (navigator.share) navigator.share({ title: d.title, url });
    else { navigator.clipboard.writeText(url); }
  };

  // Fixed colors: these sit on the photo, so they must not follow the light/night tokens.
  const iconBtn = "flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(20,18,15,0.62)] text-white backdrop-blur transition-colors hover:bg-[rgba(20,18,15,0.85)]";

  return (
    <ModalPortal>
    <div role="dialog" aria-modal="true" aria-label={d.title} className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
      <div className="calm-dialog relative flex max-h-[92dvh] w-full max-w-[760px] flex-col overflow-hidden rounded-3xl border border-calm-line bg-calm-bg font-body text-calm-ink shadow-[0_30px_90px_rgba(0,0,0,0.6)]" onClick={e => e.stopPropagation()}>
        <div className="reading-photo-header relative flex h-[min(48dvh,320px)] min-h-[240px] shrink-0 flex-col overflow-hidden sm:h-[320px]">
          <img src={image} alt={d.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(12,14,20,0.95)] via-[rgba(12,14,20,0.55)] to-[rgba(12,14,20,0.25)]" aria-hidden="true" />
          <div className="relative z-40 flex shrink-0 items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
            <span className="min-w-0 max-w-[calc(100%-6.5rem)] truncate rounded-full bg-[rgba(20,18,15,0.62)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">{localizeCategory(cat, lang)}</span>
            <div className="flex shrink-0 gap-2">
              <button onClick={handleShare} aria-label={t('devotionals.shareAria')} className={iconBtn}><Share2 size={15} /></button>
              <button type="button" onClick={onClose} aria-label={t('devotionals.closeAria')} className={`${iconBtn} relative z-50 shrink-0`}><X size={16} /></button>
            </div>
          </div>
          <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-end overflow-y-auto px-5 pb-5 pt-3 text-white sm:px-8 sm:pb-8">
            {d.versiculo && <p className="mb-2 line-clamp-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E7D9AE]"><BookOpen size={12} /> {d.versiculo}</p>}
            <h2 className="font-heading text-2xl font-bold leading-tight text-white sm:text-4xl">{d.title}</h2>
            {d.subtitulo && <p className="mt-2 text-sm text-white/75 sm:text-base">{d.subtitulo}</p>}
            {d.fecha && <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-white/65"><Clock size={11} /> {d.fecha}</span>}
          </div>
        </div>

        <div lang="es" className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          {lang === 'en' && <p lang="en" className="mx-6 mt-5 rounded-xl border border-calm-line bg-calm-paper px-4 py-2 text-xs text-calm-muted">{t('reading.sourceNotice')}</p>}
          <DevocionalExpandedContent d={d} setQrData={setQrData || (() => {})} />
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}