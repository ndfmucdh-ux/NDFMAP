import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS } from '@/lib/brandAssets';
export default function Landing() {
  return (
    <div className="landing-page relative isolate min-h-[100svh] w-full overflow-hidden bg-ndfm-dark text-ndfm-cream">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_45%,rgba(209,171,92,0.12),transparent_34%)]" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ndfm-gold/50 to-transparent" aria-hidden="true" />

      <section className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[90rem] items-center lg:grid-cols-[1.12fr_0.88fr]">
        <div className="flex flex-col items-center px-6 py-14 text-center lg:items-start lg:px-16 lg:py-20 lg:text-left xl:px-24">
          <img src={BRAND_ASSETS.church} alt="Nación de Fe Michigan Campus" className="w-52 object-contain sm:w-64 lg:w-72" fetchPriority="high" />
          <div className="my-8 h-px w-20 bg-ndfm-gold/70" aria-hidden="true" />
          <p className="font-body text-xs font-semibold uppercase tracking-[0.24em] text-ndfm-gold-light sm:text-sm">
            Diseño · Paternidad · Reino · Gobierno
          </p>
          <p className="mt-5 max-w-xl font-display text-3xl leading-tight text-ndfm-cream sm:text-4xl lg:text-5xl">
            Una casa para crecer, pertenecer y vivir con propósito.
          </p>
          <Link to="/home" className="mt-9 inline-flex min-h-12 items-center gap-3 rounded-full bg-ndfm-gold px-7 font-body text-sm font-semibold text-ndfm-deeper transition-colors hover:bg-ndfm-gold-light">
            Entrar al sitio <ArrowRight size={17} />
          </Link>
        </div>

        <div className="flex min-h-[38svh] items-center justify-center border-t border-ndfm-gold/20 px-8 py-12 lg:min-h-[100svh] lg:border-l lg:border-t-0">
          <div className="flex w-full max-w-lg flex-col items-center text-center">
            <p className="font-body text-[0.65rem] uppercase tracking-[0.3em] text-ndfm-gold/70">Somos parte de</p>
            <img src={BRAND_ASSETS.awaken} alt="Awaken Apostolic Network" className="mt-6 w-full max-w-sm object-contain sm:max-w-md" />
            <p className="mt-5 font-body text-xs uppercase tracking-[0.18em] text-ndfm-cream/60">Awaken Apostolic Network</p>
          </div>
        </div>
      </section>
    </div>
  );
}