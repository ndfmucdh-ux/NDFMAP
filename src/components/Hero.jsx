import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS } from '@/lib/brandAssets';
import { useLanguage } from '@/context/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <section id="inicio" className="relative isolate overflow-hidden bg-calm-bg text-calm-ink">
      <div className="mx-auto grid min-h-[30rem] max-w-6xl items-center gap-8 px-5 py-10 sm:min-h-[36rem] sm:px-8 lg:min-h-[38rem] lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:px-10 lg:py-14">
        <div className="relative z-10">
          <h1 className="font-display text-5xl font-normal leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="block">{t('home.hero.line1')}</span>
            <span className="mt-3 block text-calm-sage">{t('home.hero.line2')}</span>
          </h1>
          <div className="mt-9 flex flex-wrap gap-3 font-body text-sm">
            <Link to="/onboarding" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-calm-ink px-6 text-calm-paper transition-colors hover:bg-calm-sage focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">{t('home.hero.visit')} <ArrowRight size={16} /></Link>
            <Link to="/blog-predicaciones" className="inline-flex min-h-12 items-center justify-center rounded-full border border-calm-line px-6 transition-colors hover:border-calm-sage focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">{t('home.hero.message')}</Link>
          </div>
        </div>
        <figure className="relative min-h-64 overflow-hidden rounded-3xl bg-calm-sand sm:min-h-80 lg:min-h-[30rem]">
          {!imageFailed ? <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg" alt={t('home.hero.imageAlt')} onError={() => setImageFailed(true)} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center p-10"><img src={BRAND_ASSETS.churchTransparent} alt="" className="max-h-48 w-full object-contain" /></div>}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-calm-ink/25 via-transparent to-transparent" aria-hidden="true" />
        </figure>
      </div>
    </section>
  );
}