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
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-8 sm:px-8 lg:min-h-[34rem] lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-10 lg:py-16">
        <div className="relative z-10 order-2 lg:order-1">
          <h1 className="font-heading text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="block">{t('home.hero.line1')}</span>
            <span className="mt-3 block font-body text-xl font-normal text-calm-muted sm:text-2xl lg:text-3xl">{t('home.hero.line2')}</span>
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-5 font-body text-sm">
            <Link to="/onboarding" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-calm-paper px-5 text-calm-ink ring-1 ring-calm-line transition-colors hover:bg-calm-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">{t('home.hero.visit')} <ArrowRight size={15} /></Link>
            <Link to="/blog-predicaciones" className="inline-flex min-h-11 items-center underline decoration-calm-line underline-offset-[6px] transition-colors hover:text-calm-sage hover:decoration-calm-sage focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">{t('home.hero.message')}</Link>
          </div>
        </div>
        <figure className="relative order-1 mx-auto aspect-[4/5] w-full max-w-[22rem] overflow-hidden rounded-t-full rounded-b-2xl bg-calm-sand ring-1 ring-calm-line lg:order-2 lg:max-w-none lg:justify-self-end lg:w-[22rem]">
          {!imageFailed ? <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg" alt={t('home.hero.imageAlt')} onError={() => setImageFailed(true)} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center p-10"><img src={BRAND_ASSETS.churchTransparent} alt="" className="max-h-48 w-full object-contain" /></div>}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-calm-bg/40 via-transparent to-transparent" aria-hidden="true" />
        </figure>
      </div>
    </section>
  );
}