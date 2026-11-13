import { Link } from 'react-router-dom';
import { MapPin, Clock, Navigation, Phone, Youtube, Compass } from 'lucide-react';
import ConnectHero from '@/components/conectar/ConnectHero';
import useTx from '@/components/conectar/useTx';
import TripPlanner from '@/components/trip/TripPlanner';
import { calmCard, calmPrimary, calmSecondary, calmEyebrow } from '@/components/conectar/connectStyles';

const ADDRESS = '1601 Arboretum Dr SE 304, Grand Rapids, MI 49546';
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

export default function EncuentranosMichigan() {
  const tx = useTx();
  const services = [
    { day: tx('Domingos · Power Sundays', 'Sundays · Power Sundays'), time: '10:00 AM' },
    { day: tx('Miércoles · Dimensions', 'Wednesdays · Dimensions'), time: '7:00 PM' },
  ];
  return (
    <div className="calm-home min-h-screen bg-calm-bg text-calm-ink">
      <ConnectHero pageId="encuentranos-michigan" tag={tx('Encuéntranos', 'Find us')} title="Nación de Fe Michigan" subtitle={tx('Una familia que te espera en Grand Rapids.', 'A family waiting for you in Grand Rapids.')} />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <section className={`${calmCard} p-6`}>
          <p className={calmEyebrow}>{tx('Campus', 'Campus')}</p>
          <h2 className="mt-2 font-heading text-2xl">Nación de Fe Michigan</h2>
          <p className="mt-3 flex gap-2 font-body text-sm text-calm-muted"><MapPin size={18} className="shrink-0 text-calm-sage" />{ADDRESS}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={MAPS} target="_blank" rel="noopener noreferrer" className={calmPrimary}><Navigation size={16} />{tx('Cómo llegar', 'Directions')}</a>
            <Link to="/virtual-tour" className={calmSecondary}><Compass size={16} />{tx('Tour virtual', 'Virtual tour')}</Link>
          </div>
        </section>
        <section className={`${calmCard} p-6`}>
          <p className={calmEyebrow}>{tx('Horarios', 'Service times')}</p>
          <ul className="mt-3 divide-y divide-calm-line">
            {services.map(s => (
              <li key={s.day} className="flex items-center justify-between py-3 font-body text-sm">
                <span>{s.day}</span><span className="flex items-center gap-1.5 font-semibold text-calm-sage"><Clock size={15} />{s.time}</span>
              </li>
            ))}
          </ul>
        </section>
        <TripPlanner />
        <section className={`${calmCard} overflow-hidden`}>
          <iframe title="Mapa" src={`https://www.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`} className="h-72 w-full border-0" loading="lazy" />
        </section>
        <div className="flex flex-wrap gap-3">
          <Link to="/transmision" className={calmSecondary}><Youtube size={16} />{tx('Ver en vivo', 'Watch live')}</Link>
          <Link to="/visita" className={calmSecondary}><Phone size={16} />{tx('Planear mi visita', 'Plan my visit')}</Link>
        </div>
      </main>
    </div>
  );
}