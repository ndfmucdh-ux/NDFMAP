import { Link } from 'react-router-dom';
import { BRAND_ASSETS, BRAND_NAMES, BRAND_SHORT } from '@/lib/brandAssets';
export default function BrandLockup({ compact = false, to = '/home' }) {
  const imageClass = compact ? 'h-7 w-16' : 'h-8 w-20';
  return <Link to={to} className="brand-lockup grid min-h-11 min-w-0 grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 sm:grid-cols-[5rem_minmax(0,1fr)]" aria-label={`${BRAND_NAMES.church}, inicio`}>
    <span className={`${imageClass} flex items-center justify-center`}><img src={BRAND_ASSETS.churchTransparent} alt="" className="h-full w-full object-contain" /></span>
    <span className="self-center font-display text-lg font-semibold leading-tight tracking-wide text-calm-ink sm:text-xl"><span className="lg:hidden">{BRAND_SHORT.church}</span><span className="hidden lg:inline">{BRAND_NAMES.church}</span></span>
    <span className={`${imageClass} flex items-center justify-center`}><img src={BRAND_ASSETS.awakenTransparent} alt="" className="h-full w-full object-contain" /></span>
    <span className="self-center font-body text-[0.68rem] font-semibold uppercase leading-tight tracking-[0.14em] text-calm-sage"><span className="lg:hidden">{BRAND_SHORT.network}</span><span className="hidden lg:inline">{BRAND_NAMES.network}</span></span>
  </Link>;
}