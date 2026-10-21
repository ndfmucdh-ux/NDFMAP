import { Link } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import ProfileCard from './ProfileCard';

export default function MyEventsCard({ eventos = [] }) {
  const tx = useTx();
  return (
    <ProfileCard icon={CalendarDays} title={tx('Mis eventos', 'My events')}
      action={<Link to="/calendario" className="min-h-10 shrink-0 rounded-full px-3 py-2 font-body text-sm font-semibold text-calm-sage">{tx('Ver todos', 'See all')}</Link>}>
      {eventos.length === 0 ? (
        <p className="rounded-2xl bg-calm-bg p-5 text-center font-body text-sm text-calm-muted">{tx('Aún no te has registrado a ningún evento.', 'You have not registered for any events yet.')}</p>
      ) : (
        <div className="calm-chip-strip">
          {eventos.map(e => (
            <div key={e.id} className="w-56 rounded-2xl border border-calm-line bg-calm-bg p-4">
              <p className="line-clamp-2 whitespace-normal font-body text-[15px] font-semibold leading-snug text-calm-ink">{e.evento}</p>
              {e.evento_date && <p className="mt-1 font-body text-xs text-calm-muted">{e.evento_date}</p>}
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-calm-sand px-3 py-1 font-body text-xs font-semibold text-calm-sage">
                <Users size={12} /> {e.personas || 1} · {tx('Registrado', 'Registered')}
              </p>
            </div>
          ))}
        </div>
      )}
    </ProfileCard>
  );
}