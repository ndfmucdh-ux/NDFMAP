import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import CalmSpaceCard from '@/components/home/CalmSpaceCard';

export default function HomeNextEventCard() {
  const today = new Date().toISOString().split('T')[0];
  const { data: event } = useQuery({
    queryKey: ['home-next-event', today],
    queryFn: async () => (await base44.entities.Evento.filter({ date: { $gte: today } }, 'date', 1))[0] || null,
    staleTime: 300000,
  });
  const detail = event ? `${event.title} · ${event.date}` : 'Ver calendario';
  return <CalmSpaceCard to="/calendario" tile={{ label: 'Próximo encuentro' }} detail={detail} />;
}