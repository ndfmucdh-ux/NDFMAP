import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS, BRAND_NAMES } from '@/lib/brandAssets';
import '@/components/landing/landing.css';
export default function Landing() {
  return (
    <div className="landing-page no-global-pad relative isolate h-[100dvh] w-full overflow-hidden bg-ndfm-dark text-ndfm-cream">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(209,171,92,0.1),transparent_46%)]" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ndfm-gold/60 to-transparent" aria-hidden="true" />

      <section className="landing-content relative z-10 mx-auto flex h-full w-full max-w-[90rem] flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-16">
        <div className="grid w-full grid-cols-1 items-center lg:grid-cols-2">
          <div className="flex min-h-56 items-center justify-center border-b border-ndfm-gold/20 px-4 py-8 lg:min-h-80 lg:border-b-0 lg:border-r">
            <img src={BRAND_ASSETS.church} alt={BRAND_NAMES.church} className="h-48 w-full max-w-md object-contain sm:h-56 lg:h-64" fetchPriority="high" />
          </div>
          <div className="flex min-h-56 items-center justify-center px-4 py-8 lg:min-h-80">
            <img src={BRAND_ASSETS.awaken} alt={BRAND_NAMES.network} className="h-48 w-full max-w-md object-contain sm:h-56 lg:h-64" />
          </div>
        </div>

        <p className="landing-metal-text mt-8 text-center font-body text-sm font-semibold uppercase tracking-[0.22em] sm:text-base">
          Diseño · Paternidad · Reino · Gobierno
        </p>

        <Link to="/home" className="landing-enter-button mt-9 inline-flex min-h-16 items-center justify-center gap-4 rounded-full px-11 font-body text-base font-bold tracking-wide transition-[background,box-shadow] sm:px-14 sm:text-lg">
          Entrar al sitio <ArrowRight size={21} strokeWidth={2} />
        </Link>
      </section>
    </div>
  );
}