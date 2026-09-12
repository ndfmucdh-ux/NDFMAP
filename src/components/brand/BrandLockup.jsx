import { Link } from 'react-router-dom';
import { BRAND_ASSETS } from '@/lib/brandAssets';
export default function BrandLockup({ compact = false, to = '/home' }) {
  return <Link to={to} className="brand-lockup flex items-center gap-3 min-h-11 shrink-0" aria-label="Nación de Fe Michigan Campus, inicio">
    <img src={BRAND_ASSETS.church} alt="" className={compact ? 'w-11 h-11 object-contain' : 'w-14 h-14 object-contain'} />
    <span className="min-w-0"><span className="block font-display text-xl leading-none text-calm-ink">Nación de Fe</span><span className="block mt-1 font-body text-[0.65rem] uppercase tracking-[0.16em] text-calm-muted">Michigan Campus</span><span className="mt-1.5 flex items-center gap-2"><span className="w-12 h-6 rounded bg-calm-slate px-1 flex items-center"><img src={BRAND_ASSETS.awaken} alt="" className="w-full h-full object-contain" /></span><span className="font-body text-[0.55rem] uppercase tracking-[0.12em] text-calm-sage">Awaken Apostolic Network</span></span></span>
  </Link>;
}