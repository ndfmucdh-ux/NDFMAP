import { Link } from 'react-router-dom';
import { useTenant } from '@/context/TenantContext';
import { BRAND_ASSETS } from '@/lib/brandAssets';

export default function CalmHomeFooter() {
  const { currentCampus } = useTenant();
  return (
    <footer className="bg-calm-sand text-calm-ink font-body border-t border-calm-line">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-12">
        <div className="flex flex-col sm:flex-row justify-between gap-8">
          <div className="flex items-center gap-4"><img src={BRAND_ASSETS.church} alt="" className="w-14 h-14 object-contain" /><div><p className="font-display text-2xl">Nación de Fe Michigan Campus</p><p className="text-sm text-calm-muted mt-2 flex items-center gap-2"><span className="w-12 h-6 rounded bg-calm-slate px-1 flex items-center"><img src={BRAND_ASSETS.awaken} alt="" className="w-full h-full object-contain" /></span>Awaken Apostolic Network</p></div></div>
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link className="inline-flex items-center min-h-11 hover:underline" to="/red-ucdh">Awaken Network</Link>
            <Link className="inline-flex items-center min-h-11 hover:underline" to="/onboarding">Planear una visita</Link>
            <Link className="inline-flex items-center min-h-11 hover:underline" to="/donaciones">Sembrar</Link>
            <Link className="inline-flex items-center min-h-11 hover:underline" to="/perfil">Mi perfil</Link>
          </nav>
        </div>
        <p className="text-xs text-calm-muted pt-8 mt-8 border-t border-calm-line">© {new Date().getFullYear()} Nación de Fe Michigan Campus · Awaken Apostolic Network.</p>
      </div>
    </footer>
  );
}