import { Link } from 'react-router-dom';
import { BRAND_ASSETS, BRAND_NAMES } from '@/lib/brandAssets';

/** Logos only, side by side — no wordmarks (the names live inside the logos). */
export default function BrandLockup({ compact = false, to = '/home' }) {
  const size = compact ? 'h-12 sm:h-14' : 'h-14 sm:h-16';
  return (
    <Link to={to} className="brand-lockup flex min-h-11 items-center gap-3" aria-label={`${BRAND_NAMES.church}, inicio`}>
      <img src={BRAND_ASSETS.churchTransparent} alt="" className={`${size} w-auto max-w-[6.5rem] object-contain sm:max-w-[7.5rem]`} />
      <span aria-hidden="true" className="h-8 w-px bg-calm-line" />
      <img src={BRAND_ASSETS.awakenTransparent} alt="" className={`${size} w-auto max-w-[8rem] object-contain sm:max-w-[9.5rem]`} />
    </Link>
  );
}