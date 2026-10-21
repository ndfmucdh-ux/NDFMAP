import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';

export default function MinistryLogoHero({ logo, image, title, eyebrow, description }) {
  const { t } = useLanguage();
  return (
    <section aria-label={title} className="relative isolate w-full min-h-[28rem] sm:min-h-[34rem] overflow-hidden bg-calm-slate text-calm-paper mb-10 flex flex-col justify-end">
      {logo
        ? <img src={logo} alt="" className="absolute inset-x-0 top-0 -z-20 h-3/4 w-full object-contain p-8" />
        : image && <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-calm-slate via-calm-slate/60 to-transparent" />
      <div className="w-full max-w-6xl mx-auto px-5 lg:px-10 pt-10 pb-12 sm:pb-16">
        <Link to="/home" className="inline-flex min-h-11 items-center text-sm text-calm-paper/90 hover:underline">← {t('common.backHome')}</Link>
        <div className="mt-12 sm:mt-20 flex flex-col-reverse sm:flex-row items-start sm:items-end justify-between gap-7">
          <div className="max-w-2xl">
            {eyebrow && <p className="font-body text-xs uppercase tracking-widest text-calm-paper/80 mb-3">{eyebrow}</p>}
            <h1 className="font-display text-5xl sm:text-7xl leading-tight text-calm-paper">{title}</h1>
            {description && <p className="font-body text-base leading-relaxed text-calm-paper/90 max-w-xl mt-4">{description}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}