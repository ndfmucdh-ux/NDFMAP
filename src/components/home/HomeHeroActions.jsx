import { Link } from 'react-router-dom';
import { ArrowRight, Play, Film } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function HomeHeroActions() {
  const { t } = useLanguage();
  const button = 'inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-full border border-[#D9B972]/40 bg-calm-paper gold-glow px-3 py-3 text-center text-xs font-medium leading-snug text-calm-ink transition-colors hover:border-calm-sage sm:px-5 sm:text-sm';
  return <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-3 px-5 pt-4 pb-1 font-body sm:flex sm:gap-4 sm:px-8 lg:px-10">
    <Link to="/onboarding" className={button}><span className="break-normal">{t('home.hero.visit')}</span><ArrowRight size={15} className="shrink-0 text-[#D9B972]" /></Link>
    <Link to="/blog-predicaciones" className={button}><Play size={14} className="shrink-0 text-[#D9B972]" /><span className="break-normal">{t('home.hero.message')}</span></Link>
    <Link to="/clips" className={`${button} col-span-2 sm:col-span-1`}><Film size={14} className="shrink-0 text-[#D9B972]" /><span className="break-normal">Media</span></Link>
  </div>;
}