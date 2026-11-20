import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { iconFor } from '@/components/home/tileIcons.jsx';
import { useLanguage } from '@/context/LanguageContext';
import { localizeLabel } from '@/i18n/translations';

const FALLBACK = 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=60';

/** Full-width photo card: black-and-white photo, gold icon, cream title. */
export default function CalmSpaceCard({ tile, onOpen, detail, to }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const Icon = iconFor(tile.label);
  const label = localizeLabel(tile.label, lang);
  return (
    <motion.button
      type="button"
      onClick={() => (to ? navigate(to) : onOpen(tile))}
      whileTap={{ scale: 0.98 }}
      className="gold-glow group relative flex aspect-[16/8] w-full flex-col items-start justify-end overflow-hidden rounded-2xl border border-[#D9B972]/25 bg-black p-5 text-left focus-visible:outline-calm-sage"
    >
      <img src={tile.image || FALLBACK} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover grayscale transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: tile.imgPos || 'center 25%' }} />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
      <Icon aria-hidden="true" stroke="url(#metalGold)" strokeWidth={1.3} className="relative z-10 mb-3 h-10 w-10 drop-shadow-lg" />
      <h3 className="relative z-10 font-display text-xl font-medium normal-case leading-tight tracking-normal text-[#FAF5EB]">{label}</h3>
      {detail && <p className="relative z-10 mt-1 max-w-full truncate font-body text-xs text-white/75">{detail}</p>}
    </motion.button>
  );
}