import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';

/** Ministry header: the logo artwork fills the whole hero edge to edge; text sits on a soft bottom fade. */
export default function MinistryLogoHero({ logo, image, title, eyebrow, description }) {
  const { t } = useLanguage();
  const src = logo || image;
  return (
    <section aria-label={title} className="calm-hero-fixed relative isolate w-full min-h-[24rem] sm:min-h-[32rem] overflow-hidden bg-calm-slate text-calm-paper mb-10 flex flex-col justify-end">
      {src && <img src={src} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <Link to="/home" className="absolute left-5 top-5 inline-flex min-h-11 items-center rounded-full bg-black/40 px-4 text-sm text-white backdrop-blur hover:bg-black/55 lg:left-10">← {t('common.backHome')}</Link>
      <div className="w-full max-w-6xl mx-auto px-5 lg:px-10 pb-10 sm:pb-14">
        {eyebrow && <p className="font-body text-xs uppercase tracking-widest text-white/85 mb-3">{eyebrow}</p>}
        <h1 className="font-display text-4xl sm:text-6xl leading-tight text-white">{title}</h1>
        {description && <p className="font-body text-base leading-relaxed text-white/90 max-w-xl mt-3">{description}</p>}
      </div>
    </section>
  );
}