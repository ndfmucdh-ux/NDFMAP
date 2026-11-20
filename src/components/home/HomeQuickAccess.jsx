import { Link } from 'react-router-dom';
import { GraduationCap, Map, Mic, CalendarDays } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import { CARD, PHOTO, SHADE } from './veritasCard';

const ITEMS = [
  { to: '/crecer?area=estudio', icon: GraduationCap, es: 'Centro de estudio', en: 'Study center', img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=70' },
  { to: '/crecer?area=planes', icon: Map, es: 'Planes de lectura', en: 'Reading plans', img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=70' },
  { to: '/blog-predicaciones', icon: Mic, es: 'Mensajes', en: 'Messages', img: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=800&q=70' },
  { to: '/calendario', icon: CalendarDays, es: 'Eventos', en: 'Events', img: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=70' },
];

/** "Quick access" photo tiles (Veritas). */
export default function HomeQuickAccess() {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-4xl px-5 pb-8 lg:px-10">
      <h3 className="metal-title mb-3 font-body text-[11px] font-semibold uppercase tracking-[0.25em]">{tx('Acceso rápido', 'Quick access')}</h3>
      <div className="grid grid-cols-2 gap-3">
        {ITEMS.map(({ to, icon: Icon, es, en, img }) => (
          <Link key={to} to={to} className={`${CARD} flex h-24 items-end p-4`}>
            <img src={img} alt="" loading="lazy" className={PHOTO} />
            <div className={SHADE} />
            <span className="relative font-display text-xl text-[#FAF5EB]">{tx(es, en)}</span>
            <Icon size={34} strokeWidth={1.2} style={{ color: '#D9B972', stroke: '#D9B972' }} className="absolute right-3 top-1/2 z-10 -translate-y-1/2" />
          </Link>
        ))}
      </div>
    </section>
  );
}