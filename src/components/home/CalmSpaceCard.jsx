import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { iconFor } from '@/components/home/tileIcons.jsx';
import { useLanguage } from '@/context/LanguageContext';
import { localizeLabel } from '@/i18n/translations';

export default function CalmSpaceCard({ tile, onOpen, detail, to }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const Icon = iconFor(tile.label);
  const label = localizeLabel(tile.label, lang);
  return (
    <motion.button
      type="button"
      onClick={() => (to ? navigate(to) : onOpen(tile))}
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.02 }}
      className="calm-tile-pulse group relative flex min-h-[96px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-calm-line bg-calm-paper px-3 py-4 text-center transition-colors hover:border-ndfm-gold hover:bg-calm-sand focus-visible:outline-calm-sage sm:min-h-[116px]"
    >
      <Icon
        aria-hidden="true"
        stroke="url(#metalGold)"
        strokeWidth={1.1}
        className="pointer-events-none absolute -bottom-3 -right-3 h-[74px] w-[74px] opacity-30 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:h-[92px] sm:w-[92px]"
      />
      <h3 className="metal-title relative z-10 font-heading text-[1.25rem] font-bold leading-tight sm:text-2xl">{label}</h3>
      {detail && <p className="relative z-10 mt-1 max-w-full truncate font-body text-[11px] text-calm-muted">{detail}</p>}
    </motion.button>
  );
}