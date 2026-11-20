import { motion } from 'framer-motion';
import { Check, ArrowUpRight } from 'lucide-react';

const rise = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } };

export default function TourSlide({ step, image, onAction }) {
  const Icon = step.icon;
  return (
    <motion.article initial="hidden" animate="show" transition={{ staggerChildren: 0.07, delayChildren: 0.1 }} className="mx-auto w-full max-w-3xl px-5 pb-6 sm:px-8">
      <motion.div variants={rise} className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-calm-sand sm:aspect-[16/9]">
        <motion.img key={image} src={image} alt="" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} className="h-full w-full object-cover [filter:grayscale(1)_contrast(1.1)]" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <span className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-[#D9B972] backdrop-blur-md">
          <Icon size={20} />
        </span>
      </motion.div>
      <motion.p variants={rise} className="mt-6 font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9B972]">{step.eyebrow}</motion.p>
      <motion.h1 variants={rise} className="mt-1 font-display text-[34px] font-medium leading-tight text-[#D9B972] sm:text-4xl">{step.title}</motion.h1>
      <motion.p variants={rise} className="mt-3 max-w-xl font-body text-[15px] leading-relaxed text-calm-muted">{step.description}</motion.p>
      {step.tips?.length > 0 && (
        <motion.ul variants={rise} className="mt-5 space-y-2">
          {step.tips.map(tip => (
            <li key={tip} className="flex items-start gap-2.5 font-body text-sm text-calm-ink">
              <Check size={15} className="mt-0.5 shrink-0 text-[#D9B972]" />{tip}
            </li>
          ))}
        </motion.ul>
      )}
      {step.action && (
        <motion.button variants={rise} type="button" onClick={onAction} className="mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#D9B972]/50 px-5 font-body text-sm font-semibold text-[#D9B972] transition-colors hover:bg-[#D9B972]/10">
          {step.action.label} <ArrowUpRight size={15} className="text-[#D9B972]" />
        </motion.button>
      )}
    </motion.article>
  );
}