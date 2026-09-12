import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS } from '@/lib/brandAssets';
export default function Landing() {
  return <div className="landing-page min-h-[100svh] bg-ndfm-deeper text-ndfm-cream flex items-center justify-center px-6 py-10">
    <main className="w-full max-w-xl text-center flex flex-col items-center">
      <img src={BRAND_ASSETS.church} alt="Nación de Fe Michigan Campus" className="w-44 sm:w-56 max-h-56 object-contain" fetchPriority="high" />
      <div className="w-16 h-px bg-ndfm-gold/60 my-7" />
      <p className="font-body text-[0.65rem] uppercase tracking-[0.28em] text-ndfm-gold-light">Una casa de fe · Un lugar para ti</p>
      <Link to="/home" className="mt-8 min-h-12 inline-flex items-center gap-3 rounded-full border border-ndfm-gold/60 px-7 font-body text-sm text-ndfm-gold-light hover:bg-ndfm-gold hover:text-ndfm-deeper transition-colors">Entrar al sitio <ArrowRight size={16} /></Link>
      <img src={BRAND_ASSETS.awaken} alt="Awaken Apostolic Network" className="mt-10 w-52 sm:w-64 max-h-32 object-contain" />
    </main>
  </div>;
}