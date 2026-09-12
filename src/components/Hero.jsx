import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTenant } from '@/context/TenantContext';

export default function Hero() {
  const { currentCampus } = useTenant();
  return (
    <section id="inicio" className="bg-calm-bg text-calm-ink">
      <div className="max-w-6xl mx-auto px-5 lg:px-10 pt-5 pb-7 sm:pt-8 sm:pb-10 lg:pt-14 lg:pb-14 grid lg:grid-cols-2 gap-7 lg:gap-14 items-center">
        <div>
          <p className="font-body text-xs uppercase tracking-widest text-calm-sage mb-4">Nación de Fe Michigan Campus · Awaken Apostolic Network</p>
          <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-7xl tracking-tight leading-[0.98]">Una casa de fe.<br /><em className="text-calm-sage font-normal">Un lugar para ti.</em></h1>
          <p className="font-body text-base lg:text-lg text-calm-muted leading-relaxed mt-6 max-w-md">Para acercarte al Padre, compartir la vida y dar tu próximo paso. Caminamos juntos, a tu ritmo.</p>
          <div className="flex flex-wrap gap-3 mt-6 lg:mt-8 font-body text-sm">
            <Link to="/onboarding" className="min-h-12 inline-flex items-center justify-center gap-3 rounded-full bg-calm-ink text-calm-paper px-6 hover:bg-calm-sage transition-colors">Planear mi visita <ArrowRight size={16} /></Link>
            <Link to="/blog-predicaciones" className="min-h-12 inline-flex items-center justify-center rounded-full border border-calm-line px-6 hover:border-calm-sage transition-colors">Escuchar un mensaje</Link>
          </div>
        </div>
        <figure>
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg" alt="Nuestra comunidad reunida en Nación de Fe" fetchPriority="high" className="aspect-[16/10] sm:aspect-[4/3] lg:aspect-[5/4] w-full object-cover rounded-2xl lg:rounded-3xl" />
          <figcaption className="font-body text-xs text-calm-muted mt-3">Nación de Fe Michigan Campus · Fe que se vive en comunidad.</figcaption>
        </figure>
      </div>
    </section>
  );
}