import Nav from '@/components/Nav';
import CalmHomeFooter from '@/components/home/CalmHomeFooter';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';

import SpaceHero from '@/components/remodel/SpaceHero';

export default function SpaceFrame({ title, titleEn, description, descriptionEn, eyebrow = 'Nación de Fe', eyebrowEn, children, showHeader = true, image }) {
  const { lang, t } = useLanguage();
  const localizedTitle = lang === 'en' ? titleEn || title : title;
  const localizedDescription = lang === 'en' ? descriptionEn || description : description;
  const localizedEyebrow = lang === 'en' ? eyebrowEn || eyebrow : eyebrow;
  return <div className="calm-space no-global-pad">
    <Nav />
    {showHeader && image && <div className="mb-8"><SpaceHero image={image} eyebrow={localizedEyebrow} title={localizedTitle} description={localizedDescription} backLabel={t('common.backHome')} /></div>}
    {showHeader && !image && <div className="max-w-6xl mx-auto px-5 lg:px-10 pt-7 pb-8">
      <Link to="/home" className="inline-flex min-h-11 items-center text-sm text-calm-muted hover:underline">← {t('common.backHome')}</Link>
      <p className="text-[11px] uppercase tracking-[0.2em] text-calm-muted mt-4 mb-2">{localizedEyebrow}</p>
      <h1 className="font-cinzel text-3xl sm:text-5xl font-medium leading-[1.1] text-calm-ink">{localizedTitle}</h1>
      <div className="mt-3 h-px w-16 bg-calm-accent/60" />
      {localizedDescription && <p className="text-calm-muted text-base leading-relaxed max-w-2xl mt-3">{localizedDescription}</p>}
    </div>}
    {children}
    <CalmHomeFooter />
  </div>;
}