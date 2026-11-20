import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import HeroBackdrop from '@/components/home/HeroBackdrop';
import useGreeting from '@/components/home/useGreeting';
import useTx from '@/components/conectar/useTx';

const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } };
const stagger = { show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } };

export default function Hero() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const words = t('home.hero.line1').split(' ');
  const { greeting, name } = useGreeting();
  const tx = useTx();

  return (
    <section id="inicio" className="hero-dark relative isolate flex min-h-[30vh] items-end overflow-hidden text-calm-ink sm:min-h-[36vh] md:min-h-[38vh] lg:min-h-[64vh]">
      <HeroBackdrop alt={t('home.hero.imageAlt')} />
      <motion.div variants={stagger} initial="hidden" animate="show" className="relative mx-auto w-full max-w-6xl px-5 pb-5 pt-28 sm:px-8 sm:pb-8 sm:pt-28 lg:px-10 lg:pb-16 lg:pt-32">
        <h1 className="sr-only">{words.join(' ')}</h1>
        <motion.div variants={fadeUp}>
          <p className="font-display text-2xl font-medium leading-tight text-calm-ink sm:text-4xl">{greeting} <span className="text-calm-gold">{name}</span></p>
          <p className="mt-1 font-body text-sm text-calm-muted">{tx('Gracia y paz para ti.', 'Grace and peace to you.')}</p>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-10 hidden items-center gap-3 font-body text-[11px] uppercase tracking-[0.2em] text-calm-muted md:flex">
          <motion.span animate={reduce ? {} : { y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}><ChevronDown size={16} /></motion.span>
          {t('home.hero.scroll')}
        </motion.div>
      </motion.div>
    </section>
  );
}