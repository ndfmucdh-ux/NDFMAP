import { Link } from 'react-router-dom';
import { ArrowRight, Play, ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import HeroBackdrop from '@/components/home/HeroBackdrop';

const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } };
const stagger = { show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } };

export default function Hero() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const words = t('home.hero.line1').split(' ');

  return (
    <section id="inicio" className="relative isolate flex min-h-[78vh] items-end overflow-hidden text-calm-ink lg:min-h-[86vh]">
      <HeroBackdrop alt={t('home.hero.imageAlt')} />
      <motion.div variants={stagger} initial="hidden" animate="show" className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-28 sm:px-8 lg:px-10 lg:pb-24">
        <motion.p variants={fadeUp} className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-calm-line/70 bg-calm-paper/50 px-4 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-calm-muted backdrop-blur">
          <span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full rounded-full bg-calm-sage opacity-75 ${reduce ? '' : 'animate-ping'}`} /><span className="relative inline-flex h-2 w-2 rounded-full bg-calm-sage" /></span>
          Nación de Fe · Michigan
        </motion.p>

        <h1 className="max-w-4xl font-heading text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-[5.5rem]">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-1 pr-[0.28em]">
              <motion.span variants={fadeUp} className="inline-block">{w}</motion.span>
            </span>
          ))}
        </h1>
        <motion.p variants={fadeUp} className="mt-5 max-w-xl font-body text-lg text-calm-muted sm:text-2xl">{t('home.hero.line2')}</motion.p>

        <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-4 font-body text-sm">
          <Link to="/onboarding" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-calm-ink px-6 font-semibold text-calm-bg transition-colors hover:bg-calm-sage focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
            {t('home.hero.visit')} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link to="/blog-predicaciones" className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-calm-line bg-calm-paper/40 px-5 font-medium backdrop-blur transition-colors hover:border-calm-sage hover:text-calm-sage focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-calm-sage/20 text-calm-sage transition-transform duration-300 group-hover:scale-110"><Play size={11} fill="currentColor" /></span>
            {t('home.hero.message')}
          </Link>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-14 hidden items-center gap-3 font-body text-[11px] uppercase tracking-[0.2em] text-calm-muted lg:flex">
          <motion.span animate={reduce ? {} : { y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}><ChevronDown size={16} /></motion.span>
          {t('home.hero.scroll')}
        </motion.div>
      </motion.div>
    </section>
  );
}