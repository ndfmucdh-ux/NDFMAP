import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BRAND_ASSETS } from '@/lib/brandAssets';

const IMG = 'https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg';

export default function HeroBackdrop({ alt }) {
  const [failed, setFailed] = useState(false);
  const reduce = useReducedMotion();
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {!failed ? (
        <motion.img
          src={IMG} alt={alt} fetchPriority="high" onError={() => setFailed(true)}
          initial={{ scale: 1.12, opacity: 0 }}
          animate={{ scale: reduce ? 1.12 : 1, opacity: 1 }}
          transition={{ opacity: { duration: 1.2 }, scale: { duration: 18, ease: 'linear' } }}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-calm-paper p-16"><img src={BRAND_ASSETS.churchTransparent} alt="" className="max-h-56 opacity-30" /></div>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-calm-bg via-calm-bg/80 to-calm-bg/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-calm-bg via-calm-bg/30 to-calm-bg/40" />
      {!reduce && (
        <>
          <motion.div animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} className="absolute -left-32 top-1/4 h-[28rem] w-[28rem] rounded-full bg-calm-sage/20 blur-3xl" />
          <motion.div animate={{ x: [0, -50, 30, 0], y: [0, 40, -20, 0] }} transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }} className="absolute bottom-0 right-1/4 h-[22rem] w-[22rem] rounded-full bg-calm-accent/15 blur-3xl" />
        </>
      )}
    </div>
  );
}