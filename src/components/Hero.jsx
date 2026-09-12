import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTenant } from '@/context/TenantContext';

export default function Hero() {
  const { currentCampus } = useTenant();
  return (
    <section id="inicio" className="bg-calm-bg text-calm-ink">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 pt-10 pb-10 lg:pt-16 lg:pb-16 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div>
          <p className="font-body text-xs uppercase tracking-widest text-calm-sage mb-5">Una Casa de Hijos · {currentCampus?.name || 'Michigan'}</p>
          <h1 className="font-display font-normal text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-none">Una casa de fe.<br /><em className="text-calm-sage font-normal">Un lugar para ti.</em></h1>
          <p className="font-body text-base lg:text-lg text-calm-muted leading-relaxed mt-6 max-w-md">Para acercarte al Padre, compartir la vida y dar tu próximo paso. Caminamos juntos, a tu ritmo.</p>
          <div className="flex flex-wrap gap-3 mt-8 font-body text-sm">
            <Link to="/onboarding" className="min-h-12 inline-flex items-center justify-center gap-3 rounded-full bg-calm-ink text-calm-paper px-6 hover:bg-calm-sage transition-colors">Planear mi visita <ArrowRight size={16} /></Link>
            <Link to="/blog-predicaciones" className="min-h-12 inline-flex items-center justify-center rounded-full border border-calm-line px-6 hover:border-calm-sage transition-colors">Escuchar un mensaje</Link>
          </div>
        </div>
        <figure>
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/3ae4a295e_Avivamiento1.jpg" alt="Nuestra comunidad reunida en Nación de Fe" fetchPriority="high" className="aspect-[4/3] lg:aspect-[5/4] w-full object-cover rounded-3xl" />
          <figcaption className="font-body text-xs text-calm-muted mt-3">Nación de Fe · Fe que se vive en comunidad.</figcaption>
        </figure>
      </div>
    </section>
  );
}