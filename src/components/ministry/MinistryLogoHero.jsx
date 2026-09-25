import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';

export default function MinistryLogoHero({ logo, title, eyebrow, description }) {
  const { t } = useLanguage();
  return (
    <section aria-label={title} className="w-full bg-calm-slate text-calm-paper mb-10">
      <div className="max-w-6xl mx-auto px-5 lg:px-10 py-10 sm:py-14 grid md:grid-cols-[minmax(0,1fr)_minmax(220px,0.75fr)] items-center gap-8">
        <div>
          <Link to="/home" className="inline-flex min-h-11 items-center text-sm text-calm-paper/80 hover:underline">← {t('common.backHome')}</Link>
          {eyebrow && <p className="font-body text-xs uppercase tracking-widest text-calm-paper/70 mt-5 mb-3">{eyebrow}</p>}
          <h1 className="font-display text-5xl sm:text-6xl font-normal leading-tight text-calm-paper">{title}</h1>
          {description && <p className="font-body text-base leading-relaxed text-calm-paper/80 max-w-xl mt-4">{description}</p>}
        </div>
        {logo && <img src={logo} alt="" className="w-full max-w-sm max-h-56 object-contain justify-self-center" onError={event => { event.currentTarget.hidden = true; }} />}
      </div>
    </section>
  );
}