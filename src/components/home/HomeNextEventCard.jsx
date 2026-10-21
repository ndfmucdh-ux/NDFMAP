import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import CalmSpaceCard from '@/components/home/CalmSpaceCard';

/** The Vivir tile, showing the next upcoming event as its detail line. */
export default function HomeNextEventCard({ tile, onOpen }) {
  const today = new Date().toISOString().split('T')[0];
  const { data: event } = useQuery({
    queryKey: ['home-next-event', today],
    queryFn: async () => (await base44.entities.Evento.filter({ date: { $gte: today } }, 'date', 1))[0] || null,
    staleTime: 300000,
  });
  const detail = event ? `${event.title} · ${event.date}` : undefined;
  return <CalmSpaceCard tile={tile} onOpen={onOpen} detail={detail} />;
}