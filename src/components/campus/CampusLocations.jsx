import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Navigation, Phone } from 'lucide-react';
import useTx from '@/components/conectar/useTx';
import { calmCard, calmPrimary, calmEyebrow } from '@/components/conectar/connectStyles';

const queryFor = (c) => c.address || [c.name, c.city, c.state].filter(Boolean).join(', ');

export default function CampusLocations() {
  const tx = useTx();
  const [selectedId, setSelectedId] = useState(null);
  const { data: campuses = [], isLoading } = useQuery({
    queryKey: ['active-campuses'],
    queryFn: () => base44.entities.Campus.filter({ status: 'active' }, 'name', 50).then(r => r.items || r),
  });
  const selected = campuses.find(c => c.id === selectedId) || campuses[0];

  if (isLoading) return <div className={`${calmCard} h-72 animate-pulse`} aria-label={tx('Cargando mapa', 'Loading map')} />;
  if (!selected) return null;

  return (
    <section className={`${calmCard} overflow-hidden`}>
      <div className="p-6 pb-4">
        <p className={calmEyebrow}>{tx('Nuestras sedes', 'Our campuses')}</p>
        <div className="mt-3 space-y-2">
          {campuses.map(c => (
            <button key={c.id} onClick={() => setSelectedId(c.id)} aria-pressed={c.id === selected.id}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${c.id === selected.id ? 'border-calm-sage bg-calm-sand' : 'border-calm-line'}`}>
              <MapPin size={18} className="mt-0.5 shrink-0 text-calm-sage" />
              <span className="min-w-0 font-body text-sm">
                <span className="block font-semibold text-calm-ink">{c.name}</span>
                <span className="block text-calm-muted">{queryFor(c)}</span>
                {c.phone && <span className="mt-1 flex items-center gap-1 text-calm-muted"><Phone size={12} />{c.phone}</span>}
              </span>
            </button>
          ))}
        </div>
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryFor(selected))}`} target="_blank" rel="noopener noreferrer" className={`${calmPrimary} mt-4`}>
          <Navigation size={16} />{tx('Cómo llegar', 'Directions')}
        </a>
      </div>
      <iframe key={selected.id} title={tx('Mapa', 'Map')} src={`https://www.google.com/maps?q=${encodeURIComponent(queryFor(selected))}&output=embed`} className="h-72 w-full border-0" loading="lazy" />
    </section>
  );
}